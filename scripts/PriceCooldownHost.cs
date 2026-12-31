// Dedicated site-access cooldown; no credentials, URLs, network, shell or Supplier data.
using System;
using System.IO;
using System.Text;
using System.Threading;
using System.Collections.Generic;
using System.Web.Script.Serialization;

internal static class PriceCooldownHost {
    const string Origin = "chrome-extension://kdamefecpbfjnhlflnophplopmhkkeab/";
    const long MaxTime = 253402300799999L;
    static readonly UTF8Encoding Utf8 = new UTF8Encoding(false, true);
    static readonly JavaScriptSerializer Json = new JavaScriptSerializer { MaxJsonLength = 4096, RecursionLimit = 5 };
    static long Now() { return DateTimeOffset.UtcNow.ToUnixTimeMilliseconds(); }
    static byte[] ReadExactly(Stream s, int size) {
        byte[] b = new byte[size]; int n = 0;
        while (n < size) { int r = s.Read(b, n, size - n); if (r == 0) throw new EndOfStreamException(); n += r; }
        return b;
    }
    static Dictionary<string,object> Decode(string raw) {
        var obj = Json.DeserializeObject(raw) as Dictionary<string,object>;
        if (obj == null) throw new InvalidDataException(); return obj;
    }
    static long Integer(Dictionary<string,object> obj, string key) {
        object val; if (!obj.TryGetValue(key,out val) || (!(val is int) && !(val is long))) throw new InvalidDataException();
        return Convert.ToInt64(val);
    }
    static string Name(Dictionary<string,object> obj, string key) {
        object val; if (!obj.TryGetValue(key,out val) || !(val is string)) throw new InvalidDataException(); return (string)val;
    }
    static FileStream Lock(string path) {
        var deadline = DateTime.UtcNow.AddSeconds(3);
        // Attribute checks can share-conflict with an exclusive handle on Windows.
        // Retry only actual sharing/lock violations, never missing/invalid/denied paths.
        do { try { RequireRegular(path); return new FileStream(path,FileMode.Open,FileAccess.ReadWrite,FileShare.None); }
             catch (IOException e) { int code=e.HResult & 0xffff;
                 if ((code!=32 && code!=33) || DateTime.UtcNow >= deadline) throw; Thread.Sleep(30); } } while (true);
    }
    static void RequireRegular(string path) {
        if ((File.GetAttributes(path) & (FileAttributes.ReparsePoint | FileAttributes.Directory)) != 0) throw new InvalidDataException();
    }
    static void Mark(FileStream lockFile, byte value) {
        lockFile.Position = 0; lockFile.WriteByte(value); lockFile.SetLength(1); lockFile.Flush(true);
    }
    static long Execute(Dictionary<string,object> request) {
        if (Integer(request,"version") != 1) throw new InvalidDataException();
        string op = Name(request,"op");
        if ((op != "read" && op != "extend") || request.Count != (op=="read"?2:3)) throw new InvalidDataException();
        long incoming = op=="extend"?Integer(request,"untilMs"):0;
        if (incoming<0 || incoming>MaxTime || (op=="extend" && incoming==0)) throw new InvalidDataException();
        string root = AppDomain.CurrentDomain.BaseDirectory;
        string state = Path.Combine(root,"cooldown.json"), lockPath=Path.Combine(root,"cooldown.lock");
        if ((File.GetAttributes(root)&FileAttributes.ReparsePoint)!=0) throw new InvalidDataException();
        using (var gate=Lock(lockPath)) {
            // State attribute check belongs under the same lock as the atomic replacement.
            RequireRegular(state);
            if (gate.Length!=1 || gate.ReadByte()!=0) throw new InvalidDataException(); // interrupted write: fail closed
            long previous;
            using(var f=new FileStream(state,FileMode.Open,FileAccess.ReadWrite,FileShare.Read)) {
                if(f.Length<=0 || f.Length>1024) throw new InvalidDataException();
                var row=Decode(Utf8.GetString(ReadExactly(f,(int)f.Length)));
                if(row.Count!=2 || Integer(row,"version")!=1) throw new InvalidDataException();
                previous=Integer(row,"untilMs"); if(previous<0 || previous>MaxTime) throw new InvalidDataException();
            }
            if(op=="read" || incoming<=previous) return previous;
            Mark(gate,1); // durable fail-closed witness BEFORE replacement
            string temp=Path.Combine(root,"cooldown."+Guid.NewGuid().ToString("N")+".tmp");
            try {
                byte[] content=Utf8.GetBytes(Json.Serialize(new {version=1,untilMs=incoming}));
                using(var f=new FileStream(temp,FileMode.CreateNew,FileAccess.Write,FileShare.None)) { f.Write(content,0,content.Length); f.Flush(true); }
                File.Replace(temp,state,null); // same-volume atomic replace, never truncate source
                Mark(gate,0);
                return incoming;
            } finally { if(File.Exists(temp)) File.Delete(temp); }
        }
    }
    static int Main(string[] args) {
        try {
            if(args.Length<1 || !String.Equals(args[0],Origin,StringComparison.Ordinal)) return 2;
            using(var input=Console.OpenStandardInput()) using(var output=Console.OpenStandardOutput()) {
                object response;
                try {
                    int size=BitConverter.ToInt32(ReadExactly(input,4),0);
                    if(size<2 || size>4096) throw new InvalidDataException();
                    long until=Execute(Decode(Utf8.GetString(ReadExactly(input,size))));
                    response=new {version=1,ok=true,untilMs=until,nowMs=Now()};
                } catch (Exception e) {
                    if (Environment.GetEnvironmentVariable("MP_PRICE_COOLDOWN_FIXTURE_DIAGNOSTIC")=="1") Console.Error.WriteLine("cooldown-fixture-error:"+e.GetType().Name+":"+(e.HResult & 0xffff));
                    response=new {version=1,ok=false,error="cooldown-unavailable"};
                }
                byte[] bytes=Utf8.GetBytes(Json.Serialize(response));
                output.Write(BitConverter.GetBytes(bytes.Length),0,4); output.Write(bytes,0,bytes.Length); output.Flush();
            }
            return 0;
        } catch { return 1; }
    }
}
