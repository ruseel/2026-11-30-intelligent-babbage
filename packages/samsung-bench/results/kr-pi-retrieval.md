# Run kr-pi-retrieval

Adapter `pi-retrieval`, judge off, graded 2026-11-25T10:36:16.873Z. Pass 15/30, mean score 69.4%, deterministic 69.4%, judge n/a.

| category | tasks | passed | mean score |
|---|---|---|---|
| price_deals | 6 | 3 | 76.4% |
| accessibility | 2 | 1 | 75.0% |
| trade_in | 2 | 1 | 83.3% |
| specs | 8 | 4 | 66.7% |
| water_resistance | 2 | 2 | 100.0% |
| faq | 3 | 0 | 0.0% |
| options | 3 | 2 | 88.9% |
| reviews | 1 | 1 | 100.0% |
| spec_comparison | 2 | 0 | 54.2% |
| availability | 1 | 1 | 100.0% |

## ✅ k01-s26-512-price-bf (75.0)

> 미국에 사는 딸한테 갤럭시 S26 512GB 자급제(언락) 폰을 사서 보내주려고 해요. 삼성 미국 사이트에서 지금 얼마예요? 정가보다 얼마나 싼 거고, 이 블랙프라이데이 가격은 언제까지예요?

status ok, 24200 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-s26/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **price** | number | pass | found $1049.99 |
| list_price | number | pass | found $1199.99 |
| savings | number | pass | found $150 |
| bf_badge_end | regex | fail | no match for /11\s*/\s*29\|11\s*월\s*29\s*일\|Nov(?:ember\|\.)?\s*29\|2026-11-29/i |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ k02-a57-screen-weight (100.0)

> 미국 사는 손주가 저한테 갤럭시 A57 5G를 써보라고 하더라고요. 눈이 침침해서 화면이 큰 게 좋은데, 이 폰 화면이 몇 인치고 무게는 얼마나 나가요?

status ok, 2575 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-a57-5g/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **screen_in** | number | pass | found 6.7 |
| **weight_g** | number | pass | found 179 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ k03-a37-price-trade-in (100.0)

> 미국 출장 가는 김에 애 폰으로 갤럭시 A37 5G 128GB 자급제를 사 올까 해요. 삼성닷컴 미국 사이트에서 지금 얼마예요? 쓰던 폰을 보상판매하면 최대 얼마까지 깎아줘요?

status ok, 4579 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-a37-5g/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **price** | number | pass | found $389.99 |
| savings | number | pass | found $100 |
| **trade_in_max** | number | pass | found $205 |

Judge skipped: judge disabled (--no-judge or no key)

## ❌ k04-s26fe-camera (66.7)

> 일본 소도시 여행 가면 숲길이랑 돌담 사진을 많이 찍거든요. 미국 삼성닷컴에서 파는 갤럭시 S26 FE는 후면 카메라가 몇 화소짜리로 구성돼 있고, 광학 줌은 몇 배까지 돼요?

status ok, 3158 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-s26-fe/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **rear_cams** | set | fail | 2/3 found (need 3); missing: 8MP |
| **optical_3x** | regex | pass | matched "Optical Zoom 3x" |
| digital_30x | number | pass | found 30 |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: rear_cams; score 0.67 < 0.7

## ✅ k05-flip8-water (100.0)

> 주방에서 일하다 보니 폰에 물이 자주 튀어요. 갤럭시 Z 플립8은 방수가 되나요? 방수 등급이 정확히 뭐예요?

status ok, 4168 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **ip_rating** | enum | pass | states "IP48" |
| compare_ip48 | contains | pass | contains "IP48" |

Judge skipped: judge disabled (--no-judge or no key)

## ❌ k06-s26-security-updates (0.0)

> 미국 사는 아들이 갤럭시 S26을 사준다는데, 한 번 사면 오래 쓰는 편이라서요. 이 폰은 보안 업데이트를 언제까지 받을 수 있어요?

status ok, 1036 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-s26/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **security_until** | regex | fail | no match for /2033\s*년?\s*0?2\s*월\|Feb(?:ruary\|\.)?\s*(?:28,?\s*)?2033\|28\s*Feb(?:ruary)?\.?\s*2033\|2033[-./]\s*0?2/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: security_until; score 0.00 < 0.7

## ✅ k07-s26u-video (100.0)

> 방송 송출 일을 하다 보니 영상 스펙이 궁금해서요. 갤럭시 S26 울트라는 동영상을 최대 몇 K 해상도로 찍을 수 있고, 슬로모션은 최대 몇 fps까지 돼요?

status ok, 4386 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-s26-ultra/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **video_8k** | regex | pass | matched "8K" |
| 8k_30fps | regex | pass | matched "8K video @ 30 fps" |
| **slowmo_240** | number | pass | found 240 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ k08-a27-ip-price (100.0)

> 강원도 숲으로 캠핑을 자주 가서 막 굴릴 싼 폰으로 갤럭시 A27 5G를 생각하고 있어요. 방수·방진 등급이 어떻게 되고, 미국 삼성닷컴에서 얼마예요?

status ok, 4582 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-a27-5g/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **ip_rating** | enum | pass | states "IP64" |
| **price** | number | pass | found $279.99 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ k09-fold8u-1tb-price (100.0)

> 갤럭시 Z 폴드8 울트라 1TB 자급제 모델이 삼성 미국 사이트에서 정확히 얼마인지 알려주세요. 정가가 얼마고 할인 금액이 얼마인지도 같이요.

status ok, 5001 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-z-fold8-ultra/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **price** | number | pass | found $2349.99 |
| **list_price** | number | pass | found $2699.99 |
| savings | number | pass | found $350 |

Judge skipped: judge disabled (--no-judge or no key)

## ❌ k10-s26plus-vs-ultra-price (66.7)

> 가족들 폰 바꿔주느라 예산이 빠듯한데요, 갤럭시 S26+ 256GB랑 S26 울트라 256GB 자급제가 미국 삼성닷컴에서 각각 얼마고 차이가 얼마나 나요?

status ok, 5353 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-s26/buy/, https://www.samsung.com/us/smartphones/galaxy-s26-ultra/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **plus_price** | number | pass | found $949.99 |
| **ultra_price** | number | pass | found $1049.99 |
| price_gap | number | fail | found 100 but not near any of [차이, more, 더, difference, gap, 비싸] |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: score 0.67 < 0.7

## ✅ k11-fold8-screen-battery (100.0)

> 야간 경비 서면서 쉬는 시간에 한화 이글스 경기를 큰 화면으로 보고 싶어서 갤럭시 Z 폴드8을 알아보고 있어요. 펼치면 화면이 몇 인치고, 배터리 용량이랑 동영상 재생 시간은 어떻게 돼요?

status ok, 5029 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-z-fold8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **main_in** | number | pass | found 7.6 |
| **battery_mah** | number | pass | found 4800 |
| video_hours | number | pass | found 26 |

Judge skipped: judge disabled (--no-judge or no key)

## ❌ k12-s26u-privacy-display (0.0)

> 출장 다니면서 KTX나 공항 라운지에서 업무 메일을 자주 보는데요, 갤럭시 S26 울트라에 있다는 '프라이버시 디스플레이'가 정확히 어떤 기능이에요? 특정 앱에서만 켜지게 할 수도 있나요?

status ok, 3386 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-s26-ultra/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **side_dimmed** | regex | fail | no match for /(옆\|측면\|side\|주변)[^\n]{0,50}(어둡\|흐리\|dim\|안 보\|보이지\|가려)\|(dim\|어둡게\|흐리게)[^\n]{0,50}(옆\|측면\|side)/i |
| **per_app** | regex | fail | no match for /(알림\|notification)[^\n]{0,60}(앱\|app)\|(특정\|일부\|certain\|selected\|원하는)\s*(앱\|app)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: side_dimmed; critical fact failed: per_app; score 0.00 < 0.7

## ✅ k13-fold8u-camera (100.0)

> 남해 해안선 풍경을 찍으러 다니는 게 낙인데요, 갤럭시 Z 폴드8 울트라 후면 카메라는 몇 화소이고 광학 줌은 몇 배까지 돼요?

status ok, 1112 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-z-fold8-ultra/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **main_mp** | number | pass | found 200 |
| rear_cams | set | pass | 3/3 found (need 3) |
| **optical_3x** | regex | pass | matched "Optical Zoom 3x" |
| digital_30x | number | pass | found 30 |

Judge skipped: judge disabled (--no-judge or no key)

## ❌ k14-cheapest-a-series (50.0)

> 미국 사는 손녀한테 폰을 하나 사주고 싶은데 형편이 넉넉하진 않아요. 갤럭시 A17, A27, A37, A57 중에 미국 삼성닷컴에서 제일 싼 게 뭐고 얼마예요?

status ok, 6108 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-a17-5g/buy/, https://www.samsung.com/us/smartphones/galaxy-a27-5g/buy/, https://www.samsung.com/us/smartphones/galaxy-a37-5g/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **cheapest_a17** | regex | fail | no match for /A17[^\n]{0,80}(가장\|제일\|최저\|cheapest\|lowest\|싼\|저렴)\|(가장\|제일\|최저\|cheapest\|lowest)[^\n]{0,40}A17/i |
| **price** | number | pass | found $229.99 |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: answer truncated to 6000 chars for grading (was 6818); critical fact failed: cheapest_a17; score 0.50 < 0.7

## ❌ k15-s26u-trade-in (66.7)

> 내 집 마련하려고 한 푼이라도 아끼는 중인데요, 갤럭시 S26 울트라로 바꾸면서 미국 삼성닷컴에서 쓰던 폰을 보상판매하면 최대 얼마까지 받을 수 있어요? 보상판매 안 하면 따로 할인해 주는 금액도 있나요? 둘 다 받을 수 있어요?

status ok, 1526 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-s26-ultra/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **trade_in_max** | number | pass | found $720 |
| **no_trade_discount** | number | fail | found $350 but not near any of [without, no trade, 없이, 안 하, 않, 할인, discount] |
| not_combinable | regex | pass | matched "cannot be combined" |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_trade_discount; score 0.67 < 0.7

## ✅ k16-flip8-colors (100.0)

> 수채화를 그리다 보니 색감에 좀 민감해요. 갤럭시 Z 플립8은 어떤 색상들이 나와요? 삼성닷컴에서만 파는 전용 색상도 있나요?

status ok, 819 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **colors** | set | pass | 4/4 found (need 4) |
| **mint_exclusive** | regex | pass | matched "Mint (Samsung.com-exclusive color, only" |

Judge skipped: judge disabled (--no-judge or no key)

## ❌ k17-s26plus-earjack-bt (0.0)

> 재즈 들을 때 유선 이어폰을 즐겨 쓰는데요, 갤럭시 S26+에 3.5mm 이어폰 단자가 있어요? 무선으로 쓰면 블루투스 버전은 몇이에요?

status ok, 977 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-s26/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **usbc_audio** | regex | fail | no match for /USB[ -]?(Type[ -]?)?C\|C\s?타입\|타입\s?C/i |
| **no_35mm** | regex | fail | no match for /3\.5\s?mm[^\n]{0,40}(없\|않\|no\b\|not\|isn't\|doesn't\|lacks)\|(no\|without\|없는\|없이)[^\n]{0,15}3\.5\s?mm\|(이어폰\|헤드폰)\s*(단자\|잭)[ |
| bt_version | regex | fail | no match for /(bluetooth\|블루투스\|\bBT)[^\n]{0,25}6\.0\|v6\.0/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: usbc_audio; critical fact failed: no_35mm; score 0.00 < 0.7

## ✅ k18-fold8-reviews (100.0)

> 저는 뭘 사든 리뷰부터 보는 편이에요. 미국 삼성닷컴에서 갤럭시 Z 폴드8 평점이 몇 점이고 리뷰가 몇 개나 돼요? 추천 비율도 알려주세요.

status ok, 1142 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-z-fold8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **rating** | number | pass | found 4.8 |
| review_count | number | pass | found 2681 |
| recommend_pct | number | pass | found 70 |

Judge skipped: judge disabled (--no-judge or no key)

## ❌ k19-s26-vs-fe (83.3)

> 가성비를 따져보는 중인데요, 갤럭시 S26이랑 S26 FE(둘 다 256GB 자급제)의 미국 삼성닷컴 가격, RAM, 배터리 용량 차이를 비교해 주세요.

status ok, 5784 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-s26/buy/, https://www.samsung.com/us/smartphones/galaxy-s26-fe/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **s26_price** | number | pass | found $849.99 |
| **fe_price** | number | pass | found $599.99 |
| **s26_ram** | number | pass | found 12 |
| **fe_ram** | number | fail | found 8 but not near any of [ram, 램, 메모리, memory] |
| s26_battery | number | pass | found 4300 |
| fe_battery | number | pass | found 4900 |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: answer truncated to 6000 chars for grading (was 8247); critical fact failed: fe_ram

## ❌ k20-s26-ios-transfer (0.0)

> 지금 아이폰 쓰는데 갤럭시 S26으로 바꾸고 싶어요. 아이폰에 있는 사진이랑 연락처 같은 거 옮길 수 있어요? 어떻게 옮기는 거예요?

status ok, 1505 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-s26/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **smart_switch** | contains | fail | none of [Smart Switch, 스마트 스위치, 스마트스위치] |
| data_types | set | fail | 1/5 found (need 4); missing: contacts, videos, notes, calendar |
| wireless_or_cable | regex | fail | no match for /(무선\|wireless\|wirelessly)[^\n]{0,60}(케이블\|cable\|유선)\|(케이블\|cable\|유선)[^\n]{0,60}(무선\|wireless)/i |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: smart_switch; score 0.00 < 0.7

## ❌ k21-fold8-in-box (0.0)

> 갤럭시 Z 폴드8을 사면 박스에 충전기도 들어 있나요? 구성품이 뭐뭐인지 알려주세요.

status ok, 1230 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-z-fold8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **no_charger** | regex | fail | no match for /(충전기\|충전 어댑터\|어댑터\|charger\|power adapter)[^\n]{0,30}(없\|미포함\|않\|안 들어\|not included\|isn't included\|not in)\|(does not\|doesn |
| box_items | set | fail | 0/2 found (need 2); missing: Data Cable, Ejection Pin |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: no_charger; score 0.00 < 0.7

## ❌ k22-a37-vs-a57-durability (25.0)

> 현장에서 지게차 몰다 보면 폰을 자주 떨어뜨려서 튼튼한 게 필요해요. 갤럭시 A37 5G랑 A57 5G는 프레임 재질이랑 방수 등급이 어떻게 달라요?

status ok, 4982 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-a37-5g/buy/, https://www.samsung.com/us/smartphones/galaxy-a57-5g/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **a37_plastic** | regex | fail | no match for /A37[^\n]{0,100}(플라스틱\|plastic)/i |
| **a57_aluminum** | regex | fail | no match for /A57[^\n]{0,100}(알루미늄\|aluminum\|aluminium)/i |
| both_ip68 | contains | pass | contains "IP68" |
| gorilla_victus_plus | contains | fail | none of [Victus+, Victus +, 빅투스+, 빅투스 플러스, Victus Plus] |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: a37_plastic; critical fact failed: a57_aluminum; score 0.25 < 0.7

## ✅ k23-flip8-cameras (100.0)

> 반려견이랑 섬진강 산책하면서 사진을 많이 찍는데요, 갤럭시 Z 플립8 카메라는 몇 화소예요? 셀카 카메라도 알려주세요.

status ok, 1196 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **main_mp** | number | pass | found 50 |
| ultrawide_mp | number | pass | found 12 |
| **front_mp** | number | pass | found 10 |

Judge skipped: judge disabled (--no-judge or no key)

## ❌ k24-s26-weight-size (50.0)

> 혼자 역사 유적지 답사 다니는 걸 좋아해서 가볍고 작은 폰이 좋아요. 갤럭시 S26은 무게가 몇 g이고 크기(세로·가로·두께)는 어떻게 돼요?

status ok, 1119 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-s26/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **weight_g** | number | pass | found 167 |
| **dims** | set | fail | 0/3 found (need 3); missing: 149.6, 71.7, 7.2 |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: dims; score 0.50 < 0.7

## ❌ k25-fold8-vs-ultra-price (66.7)

> 갤럭시 Z 폴드8이랑 Z 폴드8 울트라 256GB 자급제가 미국 삼성닷컴에서 각각 얼마고, 둘이 가격 차이가 얼마나 나요?

status ok, 3940 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-z-fold8/buy/, https://www.samsung.com/us/smartphones/galaxy-z-fold8-ultra/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **fold8_price** | number | pass | found $1549.99 |
| **ultra_price** | number | pass | found $1749.99 |
| price_gap | number | fail | found 200 but not near any of [차이, more, 더, difference, gap, 비싸] |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: score 0.67 < 0.7

## ❌ k26-fold8u-screens-thickness (66.7)

> 일본 만화책을 모으는데 요즘은 폰으로도 많이 봐요. 갤럭시 Z 폴드8 울트라는 펼친 화면이랑 바깥 커버 화면이 각각 몇 인치예요? 접었을 때 두께는요?

status ok, 1076 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-z-fold8-ultra/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **main_in** | number | pass | found 8.0 |
| **cover_in** | number | pass | found 6.5 |
| folded_mm | number | fail | no number within tolerance of 8.9 |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: score 0.67 < 0.7

## ✅ k27-flip8-stock-delivery (100.0)

> 미국 사는 손주 생일 선물로 갤럭시 Z 플립8 256GB 자급제를 미국 삼성닷컴에서 주문하려고요. 지금 재고가 있어요? 주문하면 언제쯤 도착해요?

status ok, 1143 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-z-flip8/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **in_stock** | regex | pass | matched "available" |
| **delivery_dec1** | regex | pass | matched "Dec. 1" |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ k28-a57-bf-price (100.0)

> 형편이 빠듯해서 갤럭시 A57 5G 128GB를 생각 중인데, 블랙프라이데이라 미국 삼성닷컴에서 할인한다고 들었어요. 지금 얼마고 원래 가격은 얼마예요?

status ok, 1589 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-a57-5g/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **price** | number | pass | found $499.99 |
| **list_price** | number | pass | found $599.99 |
| savings | number | pass | found $100 |

Judge skipped: judge disabled (--no-judge or no key)

## ✅ k29-s26u-storage-ram (100.0)

> 갤럭시 S26 울트라 살 때 저장 용량은 뭐뭐 있어요? 용량마다 RAM도 달라지나요?

status ok, 2457 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-s26-ultra/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **storage** | set | pass | 3/3 found (need 3) |
| **tb_16gb** | regex | pass | matched "1TB; RAM 12GB, 16GB" |
| others_12gb | regex | pass | matched "256GB, 512GB" |

Judge skipped: judge disabled (--no-judge or no key)

## ❌ k30-s26fe-colors-monthly (66.7)

> 동생 폰을 바꿔주려고 하는데요, 갤럭시 S26 FE 256GB는 무슨 색이 있어요? 미국 삼성닷컴에서 24개월 할부로 사면 한 달에 얼마예요?

status ok, 1502 ms; citation ok (https://www.samsung.com/us/smartphones/galaxy-s26-fe/buy/)

| fact | kind | result | detail |
|---|---|---|---|
| **colors** | set | pass | 3/3 found (need 3) |
| **monthly** | number | fail | found 25 but not near any of [월, month, /mo, 할부, 개월] |
| fe_price | number | pass | found $599.99 |

Judge skipped: judge disabled (--no-judge or no key)

Fail reasons: critical fact failed: monthly; score 0.67 < 0.7
