# 跑酷专属闸门（PLAYSMITH 3.1）

brief：雨夜霓虹小城里的跑酷，收集光点，躲开无人机，关卡要有加速带和落地冲击
specHash：a1d5a480｜seed：42｜关卡长 9680px｜时长上限 90s

| 闸门 | 项目 | 结果 | 证据 |
|---|---|---|---|
| PK-01 | 品类落地（跑酷 brief 不被编译成 arena） | PASS | route=platformer/parkour-runtime；spec.genre=platformer；加速带 4、无人机 4、光点 26、平台 24 |
| PK-02 | 老手完赛（5 种子全通） | PASS | 5/5 完赛；用时 26.78/26.8/26.92/27.05/26.87s；推进 99%/99%/99%/99%/99% |
| PK-03 | 加速带生效（踩到计数 + 速度真的超基线） | PASS | 每次踩到 4/4/4/4/4 条；峰值速度 858/858/858/858/858px/s（基线 330，阈值 462） |
| PK-04 | 落地冲击分级（重落震屏 / 轻落不触发） | PASS | 重落 38 次、轻落 72 次、冲击强度分 3 档（阈值 vy>880） |
| PK-05 | 新手不卡死（能推进、不原地抖） | PASS | 平均推进 63%（阈值 40%）；最长停滞 2 tick（阈值 90） |
| PK-06 | 确定性（同种子同指纹 / 换种子换指纹） | PASS | seed42 两次 44841eec/44841eec；seed104 d6a1ea69 |
| PK-07 | 未实现品类明确拒绝（不拿 arena 冒充） | PASS | 塔防→tower-defense/towerline-template；模糊→unsupported/needs-genre-signal |
| PK-08 | 关卡结构合法（缺口 / 抬升在可达范围内） | PASS | 最大缺口 162px、最大抬升 71px、满速跳跃射程 247px（上限 gap≤168、rise≤84） |

合计：8 PASS / 0 FAIL
