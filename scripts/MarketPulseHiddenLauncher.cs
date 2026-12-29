using System;
using System.IO;
using System.Text;
using System.ComponentModel;
using System.Runtime.InteropServices;
class MarketPulseHidden {
 [StructLayout(LayoutKind.Sequential)] struct STARTUPINFO {
  public uint cb; public IntPtr lpReserved,lpDesktop,lpTitle; public uint dwX,dwY,dwXSize,dwYSize,dwXCountChars,dwYCountChars,dwFillAttribute,dwFlags; public ushort wShowWindow,cbReserved2; public IntPtr lpReserved2,hStdInput,hStdOutput,hStdError;
 }
 [StructLayout(LayoutKind.Sequential)] struct PROCESS_INFORMATION {public IntPtr hProcess,hThread; public uint processId,threadId;}
 [StructLayout(LayoutKind.Sequential)] struct BASIC {public long perProcess,perJob;public uint flags;public UIntPtr minWS,maxWS;public uint active;public UIntPtr affinity;public uint priority,scheduling;}
 [StructLayout(LayoutKind.Sequential)] struct IO {public ulong a,b,c,d,e,f;}
 [StructLayout(LayoutKind.Sequential)] struct EXTENDED {public BASIC basic;public IO io;public UIntPtr processMem,jobMem,peakProcess,peakJob;}
 [DllImport("kernel32.dll")] static extern IntPtr GetConsoleWindow();
 [DllImport("kernel32.dll",SetLastError=true)] static extern IntPtr CreateJobObject(IntPtr attrs,string name);
 [DllImport("kernel32.dll",SetLastError=true)] static extern bool SetInformationJobObject(IntPtr job,int cls,ref EXTENDED info,uint length);
 [DllImport("kernel32.dll",SetLastError=true)] static extern bool AssignProcessToJobObject(IntPtr job,IntPtr process);
 [DllImport("kernel32.dll",CharSet=CharSet.Unicode,SetLastError=true)] static extern bool CreateProcessW(string app,StringBuilder command,IntPtr pa,IntPtr ta,bool inherit,uint flags,IntPtr env,string cwd,ref STARTUPINFO si,out PROCESS_INFORMATION pi);
 [DllImport("kernel32.dll",SetLastError=true)] static extern uint ResumeThread(IntPtr thread);
 [DllImport("kernel32.dll",SetLastError=true)] static extern uint WaitForSingleObject(IntPtr h,uint time);
 [DllImport("kernel32.dll",SetLastError=true)] static extern bool GetExitCodeProcess(IntPtr h,out uint code);
 [DllImport("kernel32.dll",SetLastError=true)] static extern bool TerminateProcess(IntPtr h,uint code);
 [DllImport("kernel32.dll")] static extern bool CloseHandle(IntPtr h);
 static void Check(bool b){if(!b)throw new Win32Exception(Marshal.GetLastWin32Error());}
 static string RemainingArgs(string cmd) {
  int i=0;if(cmd.Length==0)return "";
  if(cmd[0]=='"'){i=cmd.IndexOf('"',1);if(i<0)throw new ArgumentException();i++;}
  else while(i<cmd.Length&&!Char.IsWhiteSpace(cmd[i]))i++;
  while(i<cmd.Length&&Char.IsWhiteSpace(cmd[i]))i++;return cmd.Substring(i);
 }
 static int Main() {
  IntPtr job=IntPtr.Zero; PROCESS_INFORMATION pi=new PROCESS_INFORMATION(); bool assigned=false;
  try {
   if(GetConsoleWindow()!=IntPtr.Zero)return 251;
   string args=RemainingArgs(Environment.CommandLine);if(String.IsNullOrWhiteSpace(args))return 252;
   string ps=Path.Combine(Environment.SystemDirectory,@"WindowsPowerShell\v1.0\powershell.exe");
   job=CreateJobObject(IntPtr.Zero,null);Check(job!=IntPtr.Zero);
   // Kill the primary PowerShell if scheduler terminates wrapper; normal descendant
   // browser/async dispatch lifetime stays independent, as with direct invocation.
   EXTENDED ex=new EXTENDED();ex.basic.flags=0x2000|0x1000;
   Check(SetInformationJobObject(job,9,ref ex,(uint)Marshal.SizeOf(typeof(EXTENDED))));
   STARTUPINFO si=new STARTUPINFO();si.cb=(uint)Marshal.SizeOf(typeof(STARTUPINFO));
   Check(CreateProcessW(ps,new StringBuilder("\""+ps+"\" "+args),IntPtr.Zero,IntPtr.Zero,false,0x08000000|0x4,IntPtr.Zero,Environment.CurrentDirectory,ref si,out pi));
   Check(AssignProcessToJobObject(job,pi.hProcess));assigned=true;
   Check(ResumeThread(pi.hThread)!=0xffffffff);
   Check(WaitForSingleObject(pi.hProcess,0xffffffff)==0);
   uint code;Check(GetExitCodeProcess(pi.hProcess,out code));return unchecked((int)code);
  } catch(Exception e) {
   if(pi.hProcess!=IntPtr.Zero&&!assigned)TerminateProcess(pi.hProcess,254);
   try{File.AppendAllText(Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"launcher-v2-error.log"),DateTime.UtcNow.ToString("o")+" "+e.GetType().Name+" "+e.Message+Environment.NewLine);}catch{}
   return 254;
  } finally {
   if(job!=IntPtr.Zero)CloseHandle(job);
   if(pi.hThread!=IntPtr.Zero)CloseHandle(pi.hThread);
   if(pi.hProcess!=IntPtr.Zero)CloseHandle(pi.hProcess);
  }
 }
}