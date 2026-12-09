window.MARKET_DATA = {
  "meta": {
    "snapshotAt": "2026-12-09T20:12:56+09:00",
    "sourceFile": "product-catalog.json",
    "comparisonBasis": "사용자가 지정한 쿠팡 경쟁모델의 가격 구성과 실제 확인시각 비교",
    "exclusions": "품절·수집 오류·이전 회차 가격은 현재 순위와 차액에서 제외. 카드사별 조건은 개별 확인.",
    "monitoring": {
      "enabled": true,
      "quickWatch": "매일 07:00 · 12:00 · 15:00 · 20:00 KST",
      "fullResearch": "Basic and precision scan",
      "dashboardSync": "GitHub Pages automatic deployment",
      "lastAttemptAt": "2026-12-09T20:12:56+09:00",
      "lastAttemptStatus": "success",
      "lastAttemptText": "HP 수집 결과: 검증 3, 품절 0, 일부 0 / 전체 3",
      "collectionRoute": "Windows PC · 일반 Edge 확장프로그램",
      "competitionValidationStatus": "coupang-models",
      "alertEvaluation": ""
    },
    "competitorPhase": {
      "scanSlot": "2026-12-09T20:00+09:00",
      "state": "scheduled-skip",
      "count": 4,
      "sourceRunId": null,
      "completedAt": null
    },
    "priceCalculationPolicy": "product-page-v1",
    "pricePolicyAppliedAt": "2026-11-16T05:25:29.451Z",
    "wowCouponDisplayPolicy": "checkout-match-v1",
    "wowCouponPolicyAppliedAt": "2026-11-16T06:41:54.179Z",
    "brand": "HP",
    "collectionEvidence": {
      "browser": "edge",
      "extensionVersion": "1.9.86",
      "scanSlot": "2026-12-09T20:00+09:00",
      "policyId": "chrome-07-15-whale-12-20-v1",
      "runId": "207c0638d2204ffdbe2cb9c74b585c0d",
      "sourceRunId": "207c0638d2204ffdbe2cb9c74b585c0d",
      "startedAt": "2026-12-09T11:00:38.403Z",
      "completedAt": "2026-12-09T11:12:56.903Z",
      "targetCount": 18,
      "resultCount": 18
    },
    "recoveryEvidence": {
      "reason": "whale-process-exit",
      "exitCause": "unknown",
      "primaryBrowser": "whale",
      "scanSlot": "2026-12-09T20:00+09:00",
      "chromeRunId": "39c1c829571746159e408920f07df182",
      "edgeRunId": "207c0638d2204ffdbe2cb9c74b585c0d",
      "chromeStartedAt": "2026-12-09T11:00:13.277Z",
      "chromeExtensionVersion": "1.9.86",
      "edgeExtensionVersion": "1.9.86",
      "chromeCompletedAt": null,
      "accessCheckCount": null,
      "processObservedAt": "2026-12-09T11:00:36.3856914+00:00",
      "absentChecks": 2,
      "edgeStartedAt": "2026-12-09T11:00:38.403Z",
      "targetCount": 18,
      "resultCount": 18,
      "listMatched": true
    },
    "publishedAt": "2026-12-09T20:12:56+09:00",
    "historyBrands": [
      "HP"
    ],
    "lifecycleStatus": "active",
    "renamedTo": null
  },
  "products": [
    {
      "storage": "",
      "display": "15-GB0139AX",
      "validation": "identifiers-verified",
      "offers": [
        {
          "role": "mine",
          "channel": "쿠팡",
          "seller": "내 쿠팡 상품",
          "status": "현재가 직접 확인",
          "displayPrice": 2699000,
          "instantDiscount": 0,
          "couponDiscount": 530000,
          "cardDiscount": 108450,
          "finalPrice": 2060550,
          "shipping": 0,
          "condition": "정확한 Item ID와 상품페이지·주문서 할인을 직접 확인.",
          "sourceType": "관리화면 등록 URL",
          "checkedAt": "2026-12-09 20:04",
          "confidence": "A",
          "confidenceText": "동일 Item ID의 일반 Edge 화면에서 가격 확인",
          "url": "https://www.coupang.com/vp/products/9641812639?itemId=28810435903&vendorItemId=95745501474",
          "collectionEvidence": {
            "browser": "edge",
            "extensionVersion": "1.9.86",
            "runId": "207c0638d2204ffdbe2cb9c74b585c0d",
            "checkedAt": "2026-12-09T11:04:25.941Z"
          },
          "availabilityCheckedAt": "2026-12-09 20:04",
          "srp": 2699000,
          "observedListPrice": 2699000,
          "productPagePrice": 2169000,
          "preCardPrice": 2169000,
          "priceBasisType": "crossed-out",
          "cardBenefitStatus": "captured",
          "publishedPriceBasis": "final",
          "cardEvidenceSource": "dom-snapshot",
          "cardRate": 5,
          "cardMaxDiscount": 110000,
          "cardProviders": [
            "삼성"
          ],
          "cardTerms": [
            {
              "rate": 5,
              "maxDiscount": 110000,
              "providers": [
                "와우카드(KB)"
              ]
            },
            {
              "rate": 5,
              "maxDiscount": 110000,
              "providers": [
                "KB국민",
                "KB"
              ]
            },
            {
              "rate": 5,
              "maxDiscount": 110000,
              "providers": [
                "삼성"
              ]
            },
            {
              "rate": 5,
              "maxDiscount": 110000,
              "providers": [
                "신한"
              ]
            },
            {
              "rate": 2,
              "maxDiscount": 50000,
              "providers": [
                "하나"
              ]
            },
            {
              "rate": 2,
              "maxDiscount": 50000,
              "providers": [
                "BC"
              ]
            },
            {
              "rate": 2,
              "maxDiscount": 50000,
              "providers": [
                "NH농협"
              ]
            }
          ],
          "cardBenefitText": "최대 5% 카드 즉시할인 (와우카드(KB)",
          "checkoutDiscountStatus": "captured",
          "checkoutDiscountReason": "checkout-confirmed-absent-discount-fields-zero",
          "checkoutCouponDiscount": 150000,
          "checkoutCouponSource": "checkout",
          "wowInstantDiscount": 380000,
          "priceCalculationPolicy": "product-page-v1",
          "observedWowCouponDiscount": 0,
          "checkoutPreCardItemPrice": 2169000,
          "wowCouponTreatment": "none",
          "excludedWowCouponDiscount": null,
          "wowCouponDiscount": 0,
          "checkoutDiscountCheckedAt": "2026-12-09T11:04:40.936Z",
          "checkoutUnparsedFields": [],
          "checkoutDiscountFieldStatus": null,
          "checkoutDiscountEvidence": [
            "쿠폰할인",
            "쿠폰할인 변경",
            "와우 전용 즉시할인",
            "쿠폰할인 변경 -150,000원",
            "와우 전용 즉시할인 -380,000원",
            "와우회원 총 추가 혜택 -488,450원 와우 전용 즉시할인 -380,000원 와우 전용 카드 즉시할인 -108,450원 배송비 0원"
          ],
          "alertEligible": true,
          "priceChange": 0,
          "priceTrend": "same",
          "priceComparisonAt": "2026-12-09 15:04",
          "lastVerifiedFinalPrice": 2060550,
          "lastVerifiedPriceCheckedAt": "2026-12-09 20:04",
          "priceCheckedAt": "2026-12-09 20:04"
        }
      ],
      "competitorModels": [],
      "specifications": {
        "cpu": "Ryzen9 8940HX",
        "ram": "16GB",
        "ssd": "512GB",
        "gpu": "GeForce RTX 5060",
        "os": "FreeDos"
      },
      "nickname": "하이퍼엑스 오멘 15",
      "mtm": "15-gb0139AX",
      "productId": "9641812639",
      "itemId": "28810435903",
      "vendorItemId": "95745501474",
      "category": "Notebook",
      "srp": 2699000,
      "references": [],
      "supplierMetrics": {
        "stock": 150,
        "dailySales": 0,
        "monthSales": 0,
        "stockStatus": "confirmed",
        "dailySalesStatus": "confirmed",
        "monthSalesStatus": "confirmed",
        "asOfDate": "2026-12-08",
        "month": "2026-12",
        "monthThrough": "2026-12-08",
        "sourceDate": "2026-12-08",
        "salesBasis": "outbound",
        "source": "Supplier Hub CSV"
      }
    },
    {
      "storage": "",
      "display": "15-FB3420AX",
      "validation": "identifiers-verified",
      "offers": [
        {
          "role": "mine",
          "channel": "쿠팡",
          "seller": "내 쿠팡 상품",
          "status": "현재가 직접 확인",
          "displayPrice": 1549000,
          "instantDiscount": 0,
          "couponDiscount": 450000,
          "cardDiscount": 76930,
          "finalPrice": 1022070,
          "shipping": 0,
          "condition": "정확한 Item ID와 상품페이지·주문서 할인을 직접 확인.",
          "sourceType": "관리화면 등록 URL",
          "checkedAt": "2026-12-09 20:03",
          "confidence": "A",
          "confidenceText": "동일 Item ID의 일반 Edge 화면에서 가격 확인",
          "url": "https://www.coupang.com/vp/products/9724920050?itemId=29102163402&vendorItemId=96027226300",
          "collectionEvidence": {
            "browser": "edge",
            "extensionVersion": "1.9.86",
            "runId": "207c0638d2204ffdbe2cb9c74b585c0d",
            "checkedAt": "2026-12-09T11:03:36.883Z"
          },
          "availabilityCheckedAt": "2026-12-09 20:03",
          "srp": 1549000,
          "observedListPrice": 1549000,
          "productPagePrice": 1099000,
          "preCardPrice": 1099000,
          "priceBasisType": "crossed-out",
          "cardBenefitStatus": "captured",
          "publishedPriceBasis": "final",
          "cardEvidenceSource": "dom-snapshot",
          "cardRate": 7,
          "cardMaxDiscount": 80000,
          "cardProviders": [
            "삼성"
          ],
          "cardTerms": [
            {
              "rate": 7,
              "maxDiscount": 80000,
              "providers": [
                "와우카드(KB)"
              ]
            },
            {
              "rate": 7,
              "maxDiscount": 80000,
              "providers": [
                "KB국민",
                "KB"
              ]
            },
            {
              "rate": 7,
              "maxDiscount": 80000,
              "providers": [
                "삼성"
              ]
            },
            {
              "rate": 7,
              "maxDiscount": 80000,
              "providers": [
                "신한"
              ]
            }
          ],
          "cardBenefitText": "최대 7% 카드 즉시할인 (와우카드(KB)",
          "checkoutDiscountStatus": "captured",
          "checkoutDiscountReason": "checkout-confirmed-absent-discount-fields-zero",
          "checkoutCouponDiscount": 250000,
          "checkoutCouponSource": "checkout",
          "wowInstantDiscount": 200000,
          "priceCalculationPolicy": "product-page-v1",
          "observedWowCouponDiscount": 0,
          "checkoutPreCardItemPrice": 1099000,
          "wowCouponTreatment": "none",
          "excludedWowCouponDiscount": null,
          "wowCouponDiscount": 0,
          "checkoutDiscountCheckedAt": "2026-12-09T11:03:51.441Z",
          "checkoutUnparsedFields": [],
          "checkoutDiscountFieldStatus": null,
          "checkoutDiscountEvidence": [
            "쿠폰할인",
            "쿠폰할인 변경",
            "와우 전용 즉시할인",
            "쿠폰할인 변경 -250,000원",
            "와우 전용 즉시할인 -200,000원",
            "와우회원 총 추가 혜택 -276,930원 와우 전용 즉시할인 -200,000원 와우 전용 카드 즉시할인 -76,930원 배송비 0원"
          ],
          "alertEligible": true,
          "priceChange": 0,
          "priceTrend": "same",
          "priceComparisonAt": "2026-12-09 15:03",
          "lastVerifiedFinalPrice": 1022070,
          "lastVerifiedPriceCheckedAt": "2026-12-09 20:03",
          "priceCheckedAt": "2026-12-09 20:03"
        }
      ],
      "competitorModels": [
        {
          "role": "competitor",
          "kind": "coupang-model",
          "competitorKey": "8523018005-25168623807-95375996210",
          "model": "15-fa2107TX",
          "seller": "15-fa2107TX",
          "channel": "쿠팡 경쟁모델",
          "url": "https://www.coupang.com/vp/products/8523018005?itemId=25168623807&vendorItemId=95375996210",
          "sourceType": "쿠팡 상품페이지·주문서",
          "confidence": "C",
          "srp": null,
          "shipping": null,
          "observedListPrice": null,
          "preCardPrice": null,
          "finalPrice": null,
          "alertEligible": false,
          "cardBenefitStatus": "unverified",
          "checkoutDiscountStatus": "missing",
          "status": "경쟁 조사 예정",
          "collectionStatus": null,
          "collectionIssue": null,
          "priceCheckedAt": "",
          "checkedAt": "",
          "brand": "HP",
          "note": "i5-13420H/RTX3050/8GB/512GB/FD",
          "comparisonSlot": null,
          "phaseState": "scheduled-reference"
        },
        {
          "role": "competitor",
          "kind": "coupang-model",
          "competitorKey": "9702463736-29024980088-91685641791",
          "model": "15-fa2107TX_16GB",
          "seller": "15-fa2107TX_16GB",
          "channel": "쿠팡 경쟁모델",
          "url": "https://www.coupang.com/vp/products/9702463736?itemId=29024980088&vendorItemId=91685641791",
          "sourceType": "쿠팡 상품페이지·주문서",
          "confidence": "C",
          "srp": null,
          "shipping": null,
          "observedListPrice": null,
          "preCardPrice": null,
          "finalPrice": null,
          "alertEligible": false,
          "cardBenefitStatus": "unverified",
          "checkoutDiscountStatus": "missing",
          "status": "경쟁 조사 예정",
          "collectionStatus": null,
          "collectionIssue": null,
          "priceCheckedAt": "",
          "checkedAt": "",
          "brand": "HP",
          "note": "(i5-13420H/RTX3050/16GB/512GB/FD",
          "comparisonSlot": null,
          "phaseState": "scheduled-reference"
        }
      ],
      "redwolfPublic": true,
      "specifications": {
        "cpu": "Ryzen7 7445HS",
        "ram": "8GB",
        "ssd": "512GB",
        "gpu": "GeForce RTX 4050",
        "os": "FreeDos"
      },
      "nickname": "빅터스 15",
      "mtm": "15-fb3420AX",
      "productId": "9724920050",
      "itemId": "29102163402",
      "vendorItemId": "96027226300",
      "category": "Notebook",
      "srp": 1549000,
      "references": [],
      "supplierMetrics": {
        "stock": null,
        "dailySales": null,
        "monthSales": null,
        "stockStatus": "sku-not-found",
        "dailySalesStatus": "sku-not-found",
        "monthSalesStatus": "sku-not-found",
        "asOfDate": "2026-12-08",
        "month": "2026-12",
        "monthThrough": "2026-12-08",
        "sourceDate": "2026-12-08",
        "salesBasis": "outbound",
        "source": "Supplier Hub CSV"
      }
    },
    {
      "storage": "",
      "display": "15-fc0004AU",
      "validation": "identifiers-verified",
      "offers": [
        {
          "role": "mine",
          "channel": "쿠팡",
          "seller": "내 쿠팡 상품",
          "status": "현재가 직접 확인",
          "displayPrice": 729000,
          "instantDiscount": 0,
          "couponDiscount": 177290,
          "cardDiscount": 38619,
          "finalPrice": 513091,
          "shipping": 0,
          "condition": "정확한 Item ID와 상품페이지·주문서 할인을 직접 확인.",
          "sourceType": "관리화면 등록 URL",
          "checkedAt": "2026-12-09 20:02",
          "confidence": "A",
          "confidenceText": "동일 Item ID의 일반 Edge 화면에서 가격 확인",
          "url": "https://www.coupang.com/vp/products/9743934264?itemId=29329320227&vendorItemId=96089390075",
          "collectionEvidence": {
            "browser": "edge",
            "extensionVersion": "1.9.86",
            "runId": "207c0638d2204ffdbe2cb9c74b585c0d",
            "checkedAt": "2026-12-09T11:02:46.349Z"
          },
          "availabilityCheckedAt": "2026-12-09 20:03",
          "srp": 729000,
          "observedListPrice": 729000,
          "productPagePrice": 551710,
          "preCardPrice": 551710,
          "priceBasisType": "crossed-out",
          "cardBenefitStatus": "captured",
          "publishedPriceBasis": "final",
          "cardEvidenceSource": "dom-snapshot",
          "cardRate": 7,
          "cardMaxDiscount": 40000,
          "cardProviders": [
            "삼성"
          ],
          "cardTerms": [
            {
              "rate": 7,
              "maxDiscount": 40000,
              "providers": [
                "와우카드(KB)"
              ]
            },
            {
              "rate": 7,
              "maxDiscount": 40000,
              "providers": [
                "KB국민",
                "KB"
              ]
            },
            {
              "rate": 7,
              "maxDiscount": 40000,
              "providers": [
                "삼성"
              ]
            },
            {
              "rate": 7,
              "maxDiscount": 40000,
              "providers": [
                "신한"
              ]
            }
          ],
          "cardBenefitText": "최대 7% 카드 즉시할인 (와우카드(KB)",
          "checkoutDiscountStatus": "captured",
          "checkoutDiscountReason": "checkout-confirmed-absent-discount-fields-zero",
          "checkoutCouponDiscount": 170000,
          "checkoutCouponSource": "checkout",
          "wowInstantDiscount": 7290,
          "priceCalculationPolicy": "product-page-v1",
          "observedWowCouponDiscount": 0,
          "checkoutPreCardItemPrice": 551710,
          "wowCouponTreatment": "none",
          "excludedWowCouponDiscount": null,
          "wowCouponDiscount": 0,
          "checkoutDiscountCheckedAt": "2026-12-09T11:03:01.343Z",
          "checkoutUnparsedFields": [],
          "checkoutDiscountFieldStatus": null,
          "checkoutDiscountEvidence": [
            "쿠폰할인",
            "쿠폰할인 변경",
            "와우 전용 즉시할인",
            "쿠폰할인 변경 -170,000원",
            "와우 전용 즉시할인 -7,290원",
            "와우회원 총 추가 혜택 -45,910원 와우 전용 즉시할인 -7,290원 와우 전용 카드 즉시할인 -38,620원 배송비 0원"
          ],
          "alertEligible": true,
          "priceChange": -6779,
          "priceTrend": "down",
          "priceComparisonAt": "2026-12-09 15:02",
          "lastVerifiedFinalPrice": 513091,
          "lastVerifiedPriceCheckedAt": "2026-12-09 20:02",
          "priceCheckedAt": "2026-12-09 20:02"
        }
      ],
      "nickname": "2026 Laptop 15",
      "specifications": {
        "cpu": "Athlon Silver 7120U",
        "ram": "8GB",
        "ssd": "256GB",
        "gpu": "Integrated",
        "os": "Windows 11 Home"
      },
      "redwolfPublic": true,
      "competitorModels": [
        {
          "role": "competitor",
          "kind": "coupang-model",
          "competitorKey": "9700886775-26858848404-92984476751",
          "model": "BB1422SS-N",
          "seller": "BB1422SS-N",
          "channel": "쿠팡 경쟁모델",
          "url": "https://www.coupang.com/vp/products/9700886775?itemId=26858848404&vendorItemId=92984476751",
          "sourceType": "쿠팡 상품페이지·주문서",
          "confidence": "C",
          "srp": null,
          "shipping": null,
          "observedListPrice": null,
          "preCardPrice": null,
          "finalPrice": null,
          "alertEligible": false,
          "cardBenefitStatus": "unverified",
          "checkoutDiscountStatus": "missing",
          "status": "경쟁 조사 예정",
          "collectionStatus": null,
          "collectionIssue": null,
          "priceCheckedAt": "",
          "checkedAt": "",
          "brand": "Basics",
          "note": "N100/8GB/256GB/Win11",
          "comparisonSlot": null,
          "phaseState": "scheduled-reference"
        },
        {
          "role": "competitor",
          "kind": "coupang-model",
          "competitorKey": "9702463736-29024980088-91685641791",
          "model": "83L7004VKR",
          "seller": "83L7004VKR",
          "channel": "쿠팡 경쟁모델",
          "url": "https://www.coupang.com/vp/products/9702463736?itemId=29024980088&vendorItemId=91685641791",
          "sourceType": "쿠팡 상품페이지·주문서",
          "confidence": "C",
          "srp": null,
          "shipping": null,
          "observedListPrice": null,
          "preCardPrice": null,
          "finalPrice": null,
          "alertEligible": false,
          "cardBenefitStatus": "unverified",
          "checkoutDiscountStatus": "missing",
          "status": "경쟁 조사 예정",
          "collectionStatus": null,
          "collectionIssue": null,
          "priceCheckedAt": "",
          "checkedAt": "",
          "brand": "Lenovo",
          "note": "N150/8GB/256GB/Win11",
          "comparisonSlot": null,
          "phaseState": "scheduled-reference"
        }
      ],
      "mtm": "15-fc0004AU",
      "productId": "9743934264",
      "itemId": "29329320227",
      "vendorItemId": "96089390075",
      "category": "Notebook",
      "srp": 729000,
      "references": [],
      "supplierMetrics": {
        "stock": null,
        "dailySales": null,
        "monthSales": null,
        "stockStatus": "sku-not-found",
        "dailySalesStatus": "sku-not-found",
        "monthSalesStatus": "sku-not-found",
        "asOfDate": "2026-12-08",
        "month": "2026-12",
        "monthThrough": "2026-12-08",
        "sourceDate": "2026-12-08",
        "salesBasis": "outbound",
        "source": "Supplier Hub CSV"
      }
    }
  ]
};
