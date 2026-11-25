# Run kr-pi-retrieval-v3

Adapter `pi-retrieval`, judge off, graded 2026-11-25T10:38:08.294Z. Pass 26/30, mean score 94.2%, deterministic 94.2%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| price_deals | 6 | 3 | 80.6% |
| accessibility | 2 | 2 | 100.0% |
| trade_in | 2 | 2 | 100.0% |
| specs | 8 | 7 | 95.8% |
| water_resistance | 2 | 2 | 100.0% |
| faq | 3 | 3 | 100.0% |
| options | 3 | 3 | 100.0% |
| reviews | 1 | 1 | 100.0% |
| spec_comparison | 2 | 2 | 87.5% |
| availability | 1 | 1 | 100.0% |

## ✅ k01-s26-512-price-bf (100.0)

> 미국에 사는 딸한테 갤럭시 S26 512GB 자급제(언락) 폰을 사서 보내주려고 해요. 삼성 미국 사이트에서 지금 얼마예요? 정가보다 얼마나 싼 거고, 이 블랙프라이데이 가격은 언제까지예요?

status ok, 17463 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-s26/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **price** | number | pass | found $1049.99 |
| list_price | number | pass | found $1199.99 |
| savings | number | pass | found $150 |
| bf_badge_end | regex | pass | matched "2026-11-29" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ k02-a57-screen-weight (100.0)

> 미국 사는 손주가 저한테 갤럭시 A57 5G를 써보라고 하더라고요. 눈이 침침해서 화면이 큰 게 좋은데, 이 폰 화면이 몇 인치고 무게는 얼마나 나가요?

status ok, 4455 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-a57-5g/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **screen_in** | number | pass | found 6.7 |
| **weight_g** | number | pass | found 179 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ k03-a37-price-trade-in (100.0)

> 미국 출장 가는 김에 애 폰으로 갤럭시 A37 5G 128GB 자급제를 사 올까 해요. 삼성닷컴 미국 사이트에서 지금 얼마예요? 쓰던 폰을 보상판매하면 최대 얼마까지 깎아줘요?

status ok, 8280 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-a37-5g/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **price** | number | pass | found $389.99 |
| savings | number | pass | found $100 |
| **trade_in_max** | number | pass | found $205 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ k04-s26fe-camera (100.0)

> 일본 소도시 여행 가면 숲길이랑 돌담 사진을 많이 찍거든요. 미국 삼성닷컴에서 파는 갤럭시 S26 FE는 후면 카메라가 몇 화소짜리로 구성돼 있고, 광학 줌은 몇 배까지 돼요?

status ok, 3044 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-s26-fe/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **rear_cams** | set | pass | 3/3 found (need 3) |
| **optical_3x** | regex | pass | matched "Optical Zoom 3x" |
| digital_30x | number | pass | found 30 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ k05-flip8-water (100.0)

> 주방에서 일하다 보니 폰에 물이 자주 튀어요. 갤럭시 Z 플립8은 방수가 되나요? 방수 등급이 정확히 뭐예요?

status ok, 4324 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **ip_rating** | enum | pass | states "IP48" |
| compare_ip48 | contains | pass | contains "IP48" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ k06-s26-security-updates (100.0)

> 미국 사는 아들이 갤럭시 S26을 사준다는데, 한 번 사면 오래 쓰는 편이라서요. 이 폰은 보안 업데이트를 언제까지 받을 수 있어요?

status ok, 956 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-s26/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **security_until** | regex | pass | matched "28 February 2033" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ k07-s26u-video (100.0)

> 방송 송출 일을 하다 보니 영상 스펙이 궁금해서요. 갤럭시 S26 울트라는 동영상을 최대 몇 K 해상도로 찍을 수 있고, 슬로모션은 최대 몇 fps까지 돼요?

status ok, 3719 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-s26-ultra/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **video_8k** | regex | pass | matched "8K" |
| 8k_30fps | regex | pass | matched "8K (7680 x 4320)@30fps" |
| **slowmo_240** | number | pass | found 240 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ k08-a27-ip-price (100.0)

> 강원도 숲으로 캠핑을 자주 가서 막 굴릴 싼 폰으로 갤럭시 A27 5G를 생각하고 있어요. 방수·방진 등급이 어떻게 되고, 미국 삼성닷컴에서 얼마예요?

status ok, 4743 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-a27-5g/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **ip_rating** | enum | pass | states "IP64" |
| **price** | number | pass | found $279.99 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ k09-fold8u-1tb-price (100.0)

> 갤럭시 Z 폴드8 울트라 1TB 자급제 모델이 삼성 미국 사이트에서 정확히 얼마인지 알려주세요. 정가가 얼마고 할인 금액이 얼마인지도 같이요.

status ok, 4263 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-z-fold8-ultra/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **price** | number | pass | found $2349.99 |
| **list_price** | number | pass | found $2699.99 |
| savings | number | pass | found $350 |

Judge skipped: judge disabled (--no-judge or no key)

## ❌ k10-s26plus-vs-ultra-price (66.7)

> 가족들 폰 바꿔주느라 예산이 빠듯한데요, 갤럭시 S26+ 256GB랑 S26 울트라 256GB 자급제가 미국 삼성닷컴에서 각각 얼마고 차이가 얼마나 나요?

status ok, 3940 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-s26/buy/, https://www.samsung.com/us/smartphones/galaxy-s26-ultra/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **plus_price** | number | pass | found $949.99 |
| **ultra_price** | number | pass | found $1049.99 |
| price_gap | number | fail | found 100 but not near any of [차이, more, 더, difference, gap, 비싸] |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: score 0.67 < 0.7

## ✅ k11-fold8-screen-battery (100.0)

> 야간 경비 서면서 쉬는 시간에 한화 이글스 경기를 큰 화면으로 보고 싶어서 갤럭시 Z 폴드8을 알아보고 있어요. 펼치면 화면이 몇 인치고, 배터리 용량이랑 동영상 재생 시간은 어떻게 돼요?

status ok, 3595 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-z-fold8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **main_in** | number | pass | found 7.6 |
| **battery_mah** | number | pass | found 4800 |
| video_hours | number | pass | found 26 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ k12-s26u-privacy-display (100.0)

> 출장 다니면서 KTX나 공항 라운지에서 업무 메일을 자주 보는데요, 갤럭시 S26 울트라에 있다는 '프라이버시 디스플레이'가 정확히 어떤 기능이에요? 특정 앱에서만 켜지게 할 수도 있나요?

status ok, 1957 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-s26-ultra/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **side_dimmed** | regex | pass | matched "dimmed when seen from the side" |
| **per_app** | regex | pass | matched "notifications or certain app" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ k13-fold8u-camera (100.0)

> 남해 해안선 풍경을 찍으러 다니는 게 낙인데요, 갤럭시 Z 폴드8 울트라 후면 카메라는 몇 화소이고 광학 줌은 몇 배까지 돼요?

status ok, 952 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-z-fold8-ultra/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **main_mp** | number | pass | found 200.0 |
| rear_cams | set | pass | 3/3 found (need 3) |
| **optical_3x** | regex | pass | matched "Optical Zoom 3x" |
| digital_30x | number | pass | found 30 |

Judge skipped: judge disabled (--no-judge or no key)

## ❌ k14-cheapest-a-series (50.0)

> 미국 사는 손녀한테 폰을 하나 사주고 싶은데 형편이 넉넉하진 않아요. 갤럭시 A17, A27, A37, A57 중에 미국 삼성닷컴에서 제일 싼 게 뭐고 얼마예요?

status ok, 6426 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-a17-5g/buy/, https://www.samsung.com/us/smartphones/galaxy-a27-5g/buy/, https://www.samsung.com/us/smartphones/galaxy-a37-5g/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **cheapest_a17** | regex | fail | no match for /A17[^\n]{0,80}(가장\|제일\|최저\|cheapest\|lowest\|싼\|저렴)\|(가장\|제일\|최저\|cheapest\|lowest)[^\n]{0,40}A17/i |
| **price** | number | pass | found $229.99 |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: answer truncated to 6000 chars for grading (was 7146); critical fact failed: cheapest_a17; score 0.50 < 0.7

## ✅ k15-s26u-trade-in (100.0)

> 내 집 마련하려고 한 푼이라도 아끼는 중인데요, 갤럭시 S26 울트라로 바꾸면서 미국 삼성닷컴에서 쓰던 폰을 보상판매하면 최대 얼마까지 받을 수 있어요? 보상판매 안 하면 따로 할인해 주는 금액도 있나요? 둘 다 받을 수 있어요?

status ok, 1547 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-s26-ultra/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **trade_in_max** | number | pass | found $720 |
| **no_trade_discount** | number | pass | found $350 |
| not_combinable | regex | pass | matched "cannot be combined" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ k16-flip8-colors (100.0)

> 수채화를 그리다 보니 색감에 좀 민감해요. 갤럭시 Z 플립8은 어떤 색상들이 나와요? 삼성닷컴에서만 파는 전용 색상도 있나요?

status ok, 959 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **colors** | set | pass | 4/4 found (need 4) |
| **mint_exclusive** | regex | pass | matched "Mint (Samsung.com-exclusive color, only" |

Judge skipped: judge disabled (--no-judge or no key)

## ❌ k17-s26plus-earjack-bt (66.7)

> 재즈 들을 때 유선 이어폰을 즐겨 쓰는데요, 갤럭시 S26+에 3.5mm 이어폰 단자가 있어요? 무선으로 쓰면 블루투스 버전은 몇이에요?

status ok, 977 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-s26/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **usbc_audio** | regex | pass | matched "USB Type-C" |
| **no_35mm** | regex | fail | no match for /3\.5\s?mm[^\n]{0,40}(없\|않\|no\b\|not\|isn't\|doesn't\|lacks)\|(no\|without\|없는\|없이)[^\n]{0,15}3\.5\s?mm\|(이어폰\|헤드폰)\s*(단자\|잭)[ |
| bt_version | regex | pass | matched "Bluetooth Version: Bluetooth v6.0" |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_35mm; score 0.67 < 0.7

## ✅ k18-fold8-reviews (100.0)

> 저는 뭘 사든 리뷰부터 보는 편이에요. 미국 삼성닷컴에서 갤럭시 Z 폴드8 평점이 몇 점이고 리뷰가 몇 개나 돼요? 추천 비율도 알려주세요.

status ok, 1231 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-z-fold8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **rating** | number | pass | found 4.8 |
| review_count | number | pass | found 2681 |
| recommend_pct | number | pass | found 70 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ k19-s26-vs-fe (100.0)

> 가성비를 따져보는 중인데요, 갤럭시 S26이랑 S26 FE(둘 다 256GB 자급제)의 미국 삼성닷컴 가격, RAM, 배터리 용량 차이를 비교해 주세요.

status ok, 4929 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-s26/buy/, https://www.samsung.com/us/smartphones/galaxy-s26-fe/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **s26_price** | number | pass | found $849.99 |
| **fe_price** | number | pass | found $599.99 |
| **s26_ram** | number | pass | found 12 |
| **fe_ram** | number | pass | found 8 |
| s26_battery | number | pass | found 4300 |
| fe_battery | number | pass | found 4900 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ k20-s26-ios-transfer (100.0)

> 지금 아이폰 쓰는데 갤럭시 S26으로 바꾸고 싶어요. 아이폰에 있는 사진이랑 연락처 같은 거 옮길 수 있어요? 어떻게 옮기는 거예요?

status ok, 978 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-s26/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **smart_switch** | contains | pass | contains "Smart Switch" |
| data_types | set | pass | 5/5 found (need 4) |
| wireless_or_cable | regex | pass | matched "wirelessly or use a cable" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ k21-fold8-in-box (100.0)

> 갤럭시 Z 폴드8을 사면 박스에 충전기도 들어 있나요? 구성품이 뭐뭐인지 알려주세요.

status ok, 1192 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-z-fold8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **no_charger** | regex | pass | matched "does not include a charger" |
| box_items | set | pass | 2/2 found (need 2) |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ k22-a37-vs-a57-durability (75.0)

> 현장에서 지게차 몰다 보면 폰을 자주 떨어뜨려서 튼튼한 게 필요해요. 갤럭시 A37 5G랑 A57 5G는 프레임 재질이랑 방수 등급이 어떻게 달라요?

status ok, 3307 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-a37-5g/buy/, https://www.samsung.com/us/smartphones/galaxy-a57-5g/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **a37_plastic** | regex | pass | matched "A37 5G Build: Corning® Gorilla® Glass Victus®+ (front) \| Corning® Gorilla® Glass" |
| **a57_aluminum** | regex | pass | matched "A57 Build: Corning® Gorilla® Glass Victus®+ (front) \| Corning® Gorilla® Glass Vi" |
| both_ip68 | contains | pass | contains "IP68" |
| gorilla_victus_plus | contains | fail | none of [Victus+, Victus +, 빅투스+, 빅투스 플러스, Victus Plus] |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ k23-flip8-cameras (100.0)

> 반려견이랑 섬진강 산책하면서 사진을 많이 찍는데요, 갤럭시 Z 플립8 카메라는 몇 화소예요? 셀카 카메라도 알려주세요.

status ok, 1062 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **main_mp** | number | pass | found 50.0 |
| ultrawide_mp | number | pass | found 12.0 |
| **front_mp** | number | pass | found 10 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ k24-s26-weight-size (100.0)

> 혼자 역사 유적지 답사 다니는 걸 좋아해서 가볍고 작은 폰이 좋아요. 갤럭시 S26은 무게가 몇 g이고 크기(세로·가로·두께)는 어떻게 돼요?

status ok, 969 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-s26/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **weight_g** | number | pass | found 167 |
| **dims** | set | pass | 3/3 found (need 3) |

Judge skipped: judge disabled (--no-judge or no key)

## ❌ k25-fold8-vs-ultra-price (66.7)

> 갤럭시 Z 폴드8이랑 Z 폴드8 울트라 256GB 자급제가 미국 삼성닷컴에서 각각 얼마고, 둘이 가격 차이가 얼마나 나요?

status ok, 6807 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-z-fold8/buy/, https://www.samsung.com/us/smartphones/galaxy-z-fold8-ultra/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **fold8_price** | number | pass | found $1549.99 |
| **ultra_price** | number | pass | found $1749.99 |
| price_gap | number | fail | found 200 but not near any of [차이, more, 더, difference, gap, 비싸] |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: score 0.67 < 0.7

## ✅ k26-fold8u-screens-thickness (100.0)

> 일본 만화책을 모으는데 요즘은 폰으로도 많이 봐요. 갤럭시 Z 폴드8 울트라는 펼친 화면이랑 바깥 커버 화면이 각각 몇 인치예요? 접었을 때 두께는요?

status ok, 1215 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-z-fold8-ultra/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **main_in** | number | pass | found 8.0 |
| **cover_in** | number | pass | found 6.5 |
| folded_mm | number | pass | found 8.9 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ k27-flip8-stock-delivery (100.0)

> 미국 사는 손주 생일 선물로 갤럭시 Z 플립8 256GB 자급제를 미국 삼성닷컴에서 주문하려고요. 지금 재고가 있어요? 주문하면 언제쯤 도착해요?

status ok, 1649 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **in_stock** | regex | pass | matched "available" |
| **delivery_dec1** | regex | pass | matched "Dec. 1" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ k28-a57-bf-price (100.0)

> 형편이 빠듯해서 갤럭시 A57 5G 128GB를 생각 중인데, 블랙프라이데이라 미국 삼성닷컴에서 할인한다고 들었어요. 지금 얼마고 원래 가격은 얼마예요?

status ok, 1492 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-a57-5g/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **price** | number | pass | found $499.99 |
| **list_price** | number | pass | found $599.99 |
| savings | number | pass | found $100 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ k29-s26u-storage-ram (100.0)

> 갤럭시 S26 울트라 살 때 저장 용량은 뭐뭐 있어요? 용량마다 RAM도 달라지나요?

status ok, 1060 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-s26-ultra/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **storage** | set | pass | 3/3 found (need 3) |
| **tb_16gb** | regex | pass | matched "1TB; RAM 12GB, 16GB" |
| others_12gb | regex | pass | matched "256GB, 512GB" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ k30-s26fe-colors-monthly (100.0)

> 동생 폰을 바꿔주려고 하는데요, 갤럭시 S26 FE 256GB는 무슨 색이 있어요? 미국 삼성닷컴에서 24개월 할부로 사면 한 달에 얼마예요?

status ok, 1435 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-s26-fe/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **colors** | set | pass | 3/3 found (need 3) |
| **monthly** | number | pass | found $25 |
| fe_price | number | pass | found $599.99 |

Judge skipped: judge disabled (--no-judge or no key)
