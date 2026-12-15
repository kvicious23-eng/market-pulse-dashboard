window.MARKET_DATA = {
  "meta": {
    "snapshotAt": "2026-12-15T20:13:12+09:00",
    "sourceFile": "product-catalog.json",
    "comparisonBasis": "사용자가 지정한 쿠팡 경쟁모델의 가격 구성과 실제 확인시각 비교",
    "exclusions": "품절·수집 오류·이전 회차 가격은 현재 순위와 차액에서 제외. 카드사별 조건은 개별 확인.",
    "monitoring": {
      "enabled": true,
      "quickWatch": "매일 07:00 · 12:00 · 15:00 · 20:00 KST",
      "fullResearch": "Basic and precision scan",
      "dashboardSync": "GitHub Pages automatic deployment",
      "lastAttemptAt": "2026-12-15T20:13:12+09:00",
      "lastAttemptStatus": "success",
      "lastAttemptText": "HP 수집 결과: 검증 3, 품절 0, 일부 0 / 전체 3",
      "collectionRoute": "Windows PC · 일반 Edge 확장프로그램",
      "competitionValidationStatus": "coupang-models",
      "alertEvaluation": ""
    },
    "competitorPhase": {
      "scanSlot": "2026-12-15T20:00+09:00",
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
      "extensionVersion": "1.9.87",
      "scanSlot": "2026-12-15T20:00+09:00",
      "policyId": "chrome-07-15-whale-12-20-v1",
      "runId": "88b1a03989074b45b1e7696afc56b72a",
      "sourceRunId": "88b1a03989074b45b1e7696afc56b72a",
      "startedAt": "2026-12-15T11:00:42.800Z",
      "completedAt": "2026-12-15T11:13:12.317Z",
      "targetCount": 18,
      "resultCount": 18
    },
    "recoveryEvidence": {
      "reason": "whale-process-exit",
      "exitCause": "unknown",
      "primaryBrowser": "whale",
      "scanSlot": "2026-12-15T20:00+09:00",
      "chromeRunId": "feed6a8c595340dda449c42121371181",
      "edgeRunId": "88b1a03989074b45b1e7696afc56b72a",
      "chromeStartedAt": "2026-12-15T11:00:16.690Z",
      "chromeExtensionVersion": "1.9.87",
      "edgeExtensionVersion": "1.9.87",
      "chromeCompletedAt": null,
      "accessCheckCount": null,
      "processObservedAt": "2026-12-15T11:00:40.3281631+00:00",
      "absentChecks": 2,
      "edgeStartedAt": "2026-12-15T11:00:42.800Z",
      "targetCount": 18,
      "resultCount": 18,
      "listMatched": true
    },
    "publishedAt": "2026-12-15T20:13:12+09:00",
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
          "couponDiscount": 449570,
          "cardDiscount": 179954,
          "finalPrice": 2069476,
          "shipping": 0,
          "condition": "정확한 Item ID와 상품페이지·주문서 할인을 직접 확인.",
          "sourceType": "관리화면 등록 URL",
          "checkedAt": "2026-12-15 20:04",
          "confidence": "A",
          "confidenceText": "동일 Item ID의 일반 Edge 화면에서 가격 확인",
          "url": "https://www.coupang.com/vp/products/9641812639?itemId=28810435903&vendorItemId=95745501474",
          "collectionEvidence": {
            "browser": "edge",
            "extensionVersion": "1.9.87",
            "runId": "88b1a03989074b45b1e7696afc56b72a",
            "checkedAt": "2026-12-15T11:04:35.230Z"
          },
          "availabilityCheckedAt": "2026-12-15 20:04",
          "srp": 2699000,
          "observedListPrice": 2699000,
          "productPagePrice": 2249430,
          "preCardPrice": 2249430,
          "priceBasisType": "crossed-out",
          "cardBenefitStatus": "captured",
          "publishedPriceBasis": "final",
          "cardEvidenceSource": "dom-snapshot",
          "cardRate": 8,
          "cardMaxDiscount": 200000,
          "cardProviders": [
            "NH농협"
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
              "rate": 8,
              "maxDiscount": 200000,
              "providers": [
                "삼성"
              ]
            },
            {
              "rate": 8,
              "maxDiscount": 200000,
              "providers": [
                "신한"
              ]
            },
            {
              "rate": 8,
              "maxDiscount": 200000,
              "providers": [
                "하나"
              ]
            },
            {
              "rate": 8,
              "maxDiscount": 200000,
              "providers": [
                "BC"
              ]
            },
            {
              "rate": 8,
              "maxDiscount": 200000,
              "providers": [
                "NH농협"
              ]
            }
          ],
          "cardBenefitText": "최대 8% 카드 즉시할인 (와우카드(KB)",
          "checkoutDiscountStatus": "captured",
          "checkoutDiscountReason": "checkout-confirmed-absent-discount-fields-zero",
          "checkoutCouponDiscount": 0,
          "checkoutCouponSource": "checkout",
          "wowInstantDiscount": 380000,
          "priceCalculationPolicy": "product-page-v1",
          "observedWowCouponDiscount": 227040,
          "checkoutPreCardItemPrice": 2091960,
          "wowCouponTreatment": "excluded",
          "excludedWowCouponDiscount": 227040,
          "wowCouponDiscount": 0,
          "checkoutDiscountCheckedAt": "2026-12-15T11:04:50.258Z",
          "checkoutUnparsedFields": [],
          "checkoutDiscountFieldStatus": null,
          "checkoutDiscountEvidence": [
            "쿠폰할인",
            "와우 전용 즉시할인",
            "와우 전용 쿠폰할인",
            "와우 전용 쿠폰할인 변경",
            "와우 전용 즉시할인 -380,000원",
            "와우 전용 쿠폰할인 변경 -227,040원",
            "와우회원 총 추가 혜택 -711,640원 와우 전용 즉시할인 -380,000원 와우 전용 쿠폰할인 변경 -227,040원 와우 전용 카드 즉시할인 -104,600원 배송비 0원"
          ],
          "alertEligible": true,
          "priceChange": 0,
          "priceTrend": "same",
          "priceComparisonAt": "2026-12-15 15:03",
          "lastVerifiedFinalPrice": 2069476,
          "lastVerifiedPriceCheckedAt": "2026-12-15 20:04",
          "priceCheckedAt": "2026-12-15 20:04"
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
        "asOfDate": "2026-12-14",
        "month": "2026-12",
        "monthThrough": "2026-12-14",
        "sourceDate": "2026-12-14",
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
          "couponDiscount": 294430,
          "cardDiscount": 125457,
          "finalPrice": 1129113,
          "shipping": 0,
          "condition": "정확한 Item ID와 상품페이지·주문서 할인을 직접 확인.",
          "sourceType": "관리화면 등록 URL",
          "checkedAt": "2026-12-15 20:03",
          "confidence": "A",
          "confidenceText": "동일 Item ID의 일반 Edge 화면에서 가격 확인",
          "url": "https://www.coupang.com/vp/products/9724920050?itemId=29102163402&vendorItemId=96027226300",
          "collectionEvidence": {
            "browser": "edge",
            "extensionVersion": "1.9.87",
            "runId": "88b1a03989074b45b1e7696afc56b72a",
            "checkedAt": "2026-12-15T11:03:43.467Z"
          },
          "availabilityCheckedAt": "2026-12-15 20:03",
          "srp": 1549000,
          "observedListPrice": 1549000,
          "productPagePrice": 1254570,
          "preCardPrice": 1254570,
          "priceBasisType": "crossed-out",
          "cardBenefitStatus": "captured",
          "publishedPriceBasis": "final",
          "cardEvidenceSource": "dom-snapshot",
          "cardRate": 10,
          "cardMaxDiscount": 154900,
          "cardProviders": [
            "NH농협"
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
              "rate": 10,
              "maxDiscount": 154900,
              "providers": [
                "삼성"
              ]
            },
            {
              "rate": 10,
              "maxDiscount": 154900,
              "providers": [
                "신한"
              ]
            },
            {
              "rate": 10,
              "maxDiscount": 154900,
              "providers": [
                "하나"
              ]
            },
            {
              "rate": 10,
              "maxDiscount": 154900,
              "providers": [
                "BC"
              ]
            },
            {
              "rate": 10,
              "maxDiscount": 154900,
              "providers": [
                "NH농협"
              ]
            }
          ],
          "cardBenefitText": "최대 10% 카드 즉시할인 (와우카드(KB)",
          "checkoutDiscountStatus": "captured",
          "checkoutDiscountReason": "checkout-confirmed-absent-discount-fields-zero",
          "checkoutCouponDiscount": 0,
          "checkoutCouponSource": "checkout",
          "wowInstantDiscount": 200000,
          "priceCalculationPolicy": "product-page-v1",
          "observedWowCouponDiscount": 94430,
          "checkoutPreCardItemPrice": 1254570,
          "wowCouponTreatment": "included",
          "excludedWowCouponDiscount": null,
          "wowCouponDiscount": 94430,
          "checkoutDiscountCheckedAt": "2026-12-15T11:03:58.043Z",
          "checkoutUnparsedFields": [],
          "checkoutDiscountFieldStatus": null,
          "checkoutDiscountEvidence": [
            "쿠폰할인",
            "와우 전용 즉시할인",
            "와우 전용 쿠폰할인",
            "와우 전용 쿠폰할인 변경",
            "와우 전용 즉시할인 -200,000원",
            "와우 전용 쿠폰할인 변경 -94,430원",
            "와우회원 총 추가 혜택 -374,430원 와우 전용 즉시할인 -200,000원 와우 전용 쿠폰할인 변경 -94,430원 와우 전용 카드 즉시할인 -80,000원 배송비 0원"
          ],
          "alertEligible": true,
          "priceChange": 0,
          "priceTrend": "same",
          "priceComparisonAt": "2026-12-15 15:03",
          "lastVerifiedFinalPrice": 1129113,
          "lastVerifiedPriceCheckedAt": "2026-12-15 20:03",
          "priceCheckedAt": "2026-12-15 20:03"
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
          "confidence": "A",
          "srp": null,
          "observedListPrice": 1399000,
          "preCardPrice": 1104840,
          "finalPrice": 1005405,
          "alertEligible": false,
          "cardBenefitStatus": "captured",
          "checkoutDiscountStatus": "captured",
          "status": "직전 경쟁 조사 참고",
          "collectionStatus": null,
          "collectionIssue": null,
          "priceCheckedAt": "2026-12-15 15:22:02",
          "checkedAt": "2026-12-15 15:22:02",
          "priceBasisType": "crossed-out",
          "priceCalculationPolicy": "product-page-v1",
          "productPagePrice": 1104840,
          "checkoutCouponSource": "checkout",
          "observedWowCouponDiscount": 83160,
          "checkoutPreCardItemPrice": 1104840,
          "wowCouponTreatment": "included",
          "wowCouponDiscount": 83160,
          "excludedWowCouponDiscount": null,
          "couponDiscount": 294160,
          "checkoutCouponDiscount": 1000,
          "wowInstantDiscount": 210000,
          "checkoutDiscountReason": "checkout-three-discount-fields-captured",
          "checkoutDiscountFieldStatus": null,
          "checkoutDiscountEvidence": [
            "쿠폰할인",
            "쿠폰할인 변경",
            "와우 전용 즉시할인",
            "와우 전용 쿠폰할인",
            "와우 전용 쿠폰할인 변경",
            "쿠폰할인 변경 -1,000원",
            "와우 전용 즉시할인 -210,000원",
            "와우 전용 쿠폰할인 변경 -83,160원",
            "와우회원 총 추가 혜택 -293,160원 와우 전용 즉시할인 -210,000원 와우 전용 쿠폰할인 변경 -83,160원 배송비 0원"
          ],
          "cardProviders": [
            "삼성"
          ],
          "cardTerms": [
            {
              "rate": 9,
              "maxDiscount": 123600,
              "providers": [
                "삼성"
              ]
            },
            {
              "rate": 9,
              "maxDiscount": 123600,
              "providers": [
                "신한"
              ]
            },
            {
              "rate": 9,
              "maxDiscount": 123600,
              "providers": [
                "하나"
              ]
            },
            {
              "rate": 9,
              "maxDiscount": 123600,
              "providers": [
                "BC"
              ]
            },
            {
              "rate": 9,
              "maxDiscount": 123600,
              "providers": [
                "NH농협"
              ]
            }
          ],
          "cardRate": 9,
          "cardMaxDiscount": 123600,
          "cardBenefitText": "최대 9% 카드 즉시할인 (신한, BC, NH농협, 하나, 삼성) - 와우 전용",
          "cardDiscount": 99435,
          "collectionEvidence": {
            "browser": "chrome",
            "extensionVersion": "1.9.87",
            "requestId": "cdc60a35733444449c871f154f8416a0",
            "sourceRunId": "1ea828450abb43ef9768f983cd3a92ad",
            "checkedAt": "2026-12-15T06:22:02.183Z"
          },
          "brand": "HP",
          "note": "i5-13420H/RTX3050/8GB/512GB/FD",
          "comparisonSlot": "2026-12-15T15:00+09:00",
          "phaseState": "scheduled-reference",
          "lastVerifiedFinalPrice": 1005405,
          "lastVerifiedPriceCheckedAt": "2026-12-15 15:22:02"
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
          "confidence": "A",
          "srp": null,
          "observedListPrice": 1498000,
          "preCardPrice": 1348000,
          "finalPrice": 1243140,
          "alertEligible": false,
          "cardBenefitStatus": "captured",
          "checkoutDiscountStatus": "captured",
          "status": "직전 경쟁 조사 참고",
          "collectionStatus": null,
          "collectionIssue": null,
          "priceCheckedAt": "2026-12-15 15:22:50",
          "checkedAt": "2026-12-15 15:22:50",
          "priceBasisType": "crossed-out",
          "priceCalculationPolicy": "product-page-v1",
          "productPagePrice": 1348000,
          "checkoutCouponSource": "checkout",
          "observedWowCouponDiscount": 0,
          "checkoutPreCardItemPrice": 1348000,
          "wowCouponTreatment": "none",
          "wowCouponDiscount": 0,
          "excludedWowCouponDiscount": null,
          "couponDiscount": 150000,
          "checkoutCouponDiscount": 0,
          "wowInstantDiscount": 150000,
          "checkoutDiscountReason": "checkout-confirmed-absent-discount-fields-zero",
          "checkoutDiscountFieldStatus": null,
          "checkoutDiscountEvidence": [
            "와우 전용 즉시할인",
            "와우 전용 즉시할인 -150,000원",
            "와우회원 총 추가 혜택 -150,000원 와우 전용 즉시할인 -150,000원 배송비 0원"
          ],
          "cardProviders": [
            "삼성"
          ],
          "cardTerms": [
            {
              "rate": 8,
              "maxDiscount": 104860,
              "providers": [
                "삼성"
              ]
            },
            {
              "rate": 8,
              "maxDiscount": 104860,
              "providers": [
                "신한"
              ]
            },
            {
              "rate": 8,
              "maxDiscount": 104860,
              "providers": [
                "하나"
              ]
            },
            {
              "rate": 8,
              "maxDiscount": 104860,
              "providers": [
                "BC"
              ]
            },
            {
              "rate": 8,
              "maxDiscount": 104860,
              "providers": [
                "NH농협"
              ]
            }
          ],
          "cardRate": 8,
          "cardMaxDiscount": 104860,
          "cardBenefitText": "최대 8% 카드 즉시할인 (신한, BC, NH농협, 하나, 삼성) - 와우 전용",
          "cardDiscount": 104860,
          "collectionEvidence": {
            "browser": "chrome",
            "extensionVersion": "1.9.87",
            "requestId": "cdc60a35733444449c871f154f8416a0",
            "sourceRunId": "1ea828450abb43ef9768f983cd3a92ad",
            "checkedAt": "2026-12-15T06:22:50.844Z"
          },
          "brand": "HP",
          "note": "i5-13420H/RTX3050/16GB/512GB/FD",
          "comparisonSlot": "2026-12-15T15:00+09:00",
          "phaseState": "scheduled-reference",
          "lastVerifiedFinalPrice": 1243140,
          "lastVerifiedPriceCheckedAt": "2026-12-15 15:22:50"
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
        "asOfDate": "2026-12-14",
        "month": "2026-12",
        "monthThrough": "2026-12-14",
        "sourceDate": "2026-12-14",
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
          "couponDiscount": 203550,
          "cardDiscount": 36781,
          "finalPrice": 488669,
          "shipping": 0,
          "condition": "정확한 Item ID와 상품페이지·주문서 할인을 직접 확인.",
          "sourceType": "관리화면 등록 URL",
          "checkedAt": "2026-12-15 20:03",
          "confidence": "A",
          "confidenceText": "동일 Item ID의 일반 Edge 화면에서 가격 확인",
          "url": "https://www.coupang.com/vp/products/9743934264?itemId=29329320227&vendorItemId=96089390075",
          "collectionEvidence": {
            "browser": "edge",
            "extensionVersion": "1.9.87",
            "runId": "88b1a03989074b45b1e7696afc56b72a",
            "checkedAt": "2026-12-15T11:03:00.518Z"
          },
          "availabilityCheckedAt": "2026-12-15 20:03",
          "srp": 729000,
          "observedListPrice": 729000,
          "productPagePrice": 525450,
          "preCardPrice": 525450,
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
          "checkoutDiscountReason": "checkout-three-discount-fields-captured",
          "checkoutCouponDiscount": 180000,
          "checkoutCouponSource": "checkout",
          "wowInstantDiscount": 7290,
          "priceCalculationPolicy": "product-page-v1",
          "observedWowCouponDiscount": 16260,
          "checkoutPreCardItemPrice": 525450,
          "wowCouponTreatment": "included",
          "excludedWowCouponDiscount": null,
          "wowCouponDiscount": 16260,
          "checkoutDiscountCheckedAt": "2026-12-15T11:03:07.499Z",
          "checkoutUnparsedFields": [],
          "checkoutDiscountFieldStatus": null,
          "checkoutDiscountEvidence": [
            "쿠폰할인",
            "쿠폰할인 변경",
            "와우 전용 즉시할인",
            "와우 전용 쿠폰할인",
            "와우 전용 쿠폰할인 변경",
            "쿠폰할인 변경 -180,000원",
            "와우 전용 즉시할인 -7,290원",
            "와우 전용 쿠폰할인 변경 -16,260원",
            "와우회원 총 추가 혜택 -60,340원 와우 전용 즉시할인 -7,290원 와우 전용 쿠폰할인 변경 -16,260원 와우 전용 카드 즉시할인 -36,790원 배송비 0원"
          ],
          "alertEligible": true,
          "priceChange": 0,
          "priceTrend": "same",
          "priceComparisonAt": "2026-12-15 15:02",
          "lastVerifiedFinalPrice": 488669,
          "lastVerifiedPriceCheckedAt": "2026-12-15 20:03",
          "priceCheckedAt": "2026-12-15 20:03"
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
          "confidence": "A",
          "srp": null,
          "observedListPrice": 598000,
          "preCardPrice": 553750,
          "finalPrice": 526063,
          "alertEligible": false,
          "cardBenefitStatus": "captured",
          "checkoutDiscountStatus": "captured",
          "status": "직전 경쟁 조사 참고",
          "collectionStatus": null,
          "collectionIssue": null,
          "priceCheckedAt": "2026-12-15 15:20:35",
          "checkedAt": "2026-12-15 15:20:35",
          "priceBasisType": "crossed-out",
          "priceCalculationPolicy": "product-page-v1",
          "productPagePrice": 553750,
          "checkoutCouponSource": "checkout",
          "observedWowCouponDiscount": 40040,
          "checkoutPreCardItemPrice": 540020,
          "wowCouponTreatment": "excluded",
          "wowCouponDiscount": 0,
          "excludedWowCouponDiscount": 40040,
          "couponDiscount": 44250,
          "checkoutCouponDiscount": 0,
          "wowInstantDiscount": 17940,
          "checkoutDiscountReason": "checkout-confirmed-absent-discount-fields-zero",
          "checkoutDiscountFieldStatus": null,
          "checkoutDiscountEvidence": [
            "쿠폰할인",
            "와우 전용 즉시할인",
            "와우 전용 쿠폰할인",
            "와우 전용 쿠폰할인 변경",
            "와우 전용 즉시할인 -17,940원",
            "와우 전용 쿠폰할인 변경 -40,040원",
            "와우회원 총 추가 혜택 -57,980원 와우 전용 즉시할인 -17,940원 와우 전용 쿠폰할인 변경 -40,040원 배송비 0원"
          ],
          "cardProviders": [
            "삼성"
          ],
          "cardTerms": [
            {
              "rate": 5,
              "maxDiscount": 29150,
              "providers": [
                "삼성"
              ]
            },
            {
              "rate": 5,
              "maxDiscount": 29150,
              "providers": [
                "하나"
              ]
            },
            {
              "rate": 5,
              "maxDiscount": 29150,
              "providers": [
                "BC"
              ]
            },
            {
              "rate": 5,
              "maxDiscount": 29150,
              "providers": [
                "NH농협"
              ]
            }
          ],
          "cardRate": 5,
          "cardMaxDiscount": 29150,
          "cardBenefitText": "최대 5% 카드 즉시할인 (BC, NH농협, 하나, 삼성) - 와우 전용",
          "cardDiscount": 27687,
          "collectionEvidence": {
            "browser": "chrome",
            "extensionVersion": "1.9.87",
            "requestId": "cdc60a35733444449c871f154f8416a0",
            "sourceRunId": "1ea828450abb43ef9768f983cd3a92ad",
            "checkedAt": "2026-12-15T06:20:35.305Z"
          },
          "brand": "Basics",
          "note": "N100/8GB/256GB/Win11",
          "comparisonSlot": "2026-12-15T15:00+09:00",
          "phaseState": "scheduled-reference",
          "lastVerifiedFinalPrice": 526063,
          "lastVerifiedPriceCheckedAt": "2026-12-15 15:20:35"
        },
        {
          "role": "competitor",
          "kind": "coupang-model",
          "competitorKey": "9746115886-29176898653-96098186253",
          "model": "83L7004VKR",
          "seller": "83L7004VKR",
          "channel": "쿠팡 경쟁모델",
          "url": "https://www.coupang.com/vp/products/9746115886?itemId=29176898653&vendorItemId=96098186253",
          "sourceType": "쿠팡 상품페이지·주문서",
          "confidence": "A",
          "srp": null,
          "observedListPrice": 699000,
          "preCardPrice": 549000,
          "finalPrice": 549000,
          "alertEligible": false,
          "cardBenefitStatus": "none",
          "checkoutDiscountStatus": "captured",
          "status": "직전 경쟁 조사 참고",
          "collectionStatus": null,
          "collectionIssue": null,
          "priceCheckedAt": "2026-12-15 15:21:20",
          "checkedAt": "2026-12-15 15:21:20",
          "priceBasisType": "crossed-out",
          "priceCalculationPolicy": "product-page-v1",
          "productPagePrice": 549000,
          "checkoutCouponSource": "checkout",
          "observedWowCouponDiscount": 30000,
          "checkoutPreCardItemPrice": 549000,
          "wowCouponTreatment": "included",
          "wowCouponDiscount": 30000,
          "excludedWowCouponDiscount": null,
          "couponDiscount": 150000,
          "checkoutCouponDiscount": 120000,
          "wowInstantDiscount": 0,
          "checkoutDiscountReason": "checkout-confirmed-absent-discount-fields-zero",
          "checkoutDiscountFieldStatus": null,
          "checkoutDiscountEvidence": [
            "쿠폰할인",
            "쿠폰할인 변경",
            "와우 전용 쿠폰할인",
            "와우 전용 쿠폰할인 변경",
            "쿠폰할인 변경 -120,000원",
            "와우 전용 쿠폰할인 변경 -30,000원",
            "와우회원 총 추가 혜택 -30,000원 와우 전용 쿠폰할인 변경 -30,000원 배송비 0원"
          ],
          "cardProviders": [],
          "cardTerms": [],
          "cardRate": null,
          "cardMaxDiscount": null,
          "cardBenefitText": "",
          "cardDiscount": 0,
          "collectionEvidence": {
            "browser": "chrome",
            "extensionVersion": "1.9.87",
            "requestId": "cdc60a35733444449c871f154f8416a0",
            "sourceRunId": "1ea828450abb43ef9768f983cd3a92ad",
            "checkedAt": "2026-12-15T06:21:20.733Z"
          },
          "brand": "Lenovo",
          "note": "N150/8GB/256GB/Win11",
          "comparisonSlot": "2026-12-15T15:00+09:00",
          "phaseState": "scheduled-reference",
          "lastVerifiedFinalPrice": 549000,
          "lastVerifiedPriceCheckedAt": "2026-12-15 15:21:20"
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
        "asOfDate": "2026-12-14",
        "month": "2026-12",
        "monthThrough": "2026-12-14",
        "sourceDate": "2026-12-14",
        "salesBasis": "outbound",
        "source": "Supplier Hub CSV"
      }
    }
  ]
};
