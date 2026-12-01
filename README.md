# PLAYSMITH · 玩匠

**一个工具，两个技能，三种模型。**

PLAYSMITH 让 0.5B–3B 的小模型把一句话编译成可验证的游戏：一句话 → 声明式规格 → 27 局自动试玩 → 10 项闸门 → 有界修复 → 单文件 HTML。
GAZE 用截图、日志和运行时探针替 27B 模型选技能，而不是让模型自己猜。
交付纪律给强模型一张 30 秒肉眼验收清单，让它们别再花十分钟去修一个肉眼一看就知道的 bug。

## 本仓库内容

| 文件 | 说明 |
| --- | --- |
| `index.html` | 官网单文件版本，双击即可在浏览器打开，无需构建、无外部依赖 |
| `PLAYSMITH-创作手记.pdf` | 创作手记：技术实现、工具体验与问题解决过程 |

## 在线入口

- 官网：https://playsmith-ai-2026-v2.surge.sh/
- 魔搭创空间（在线试玩）：https://modelscope.cn/studios/AB007009/playsmith
- 试玩页：https://playsmith-ai-2026-v2.surge.sh/?auto=1

## 本地查看

```bash
git clone https://github.com/playsmith-lab/playsmith.git
cd playsmith
# 直接双击 index.html，或起一个静态服务器
python -m http.server 8080
```

## 许可

代码与文档以 MIT 协议开源，见 [LICENSE](LICENSE)。第三方素材与模型来源在页面与创作手记中标注。
