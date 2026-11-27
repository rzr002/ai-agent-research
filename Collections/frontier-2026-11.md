# 近半年 Agent 代表作 · 2026年11月

收录 2026 年 5 月 27 日至 11 月 27 日首次公开的工作。候选来自 OpenAlex 的 Agent 主题检索、顶会获奖与论文集、实验室发布页，以及相关论文引用的前后作。逐篇核对首发日期和署名，再看同行是否实际采用了方法或基准、会议如何评议、同一索引条目收到了多少引用。对预印本，区分实跑、改编与转引。读序按研究问题安排，刚发布、外部验证还少的工作标为「前沿跟踪」。引用数是 11 月 27 日查询的快照。

## 1. 优先读 · [OSWorld 2.0: Benchmarking Computer Use Agents on Long-Horizon Real-World Tasks](https://arxiv.org/abs/2606.29537)

一趟出差，Agent 按下提交、拿到了报销单号，却因津贴地点和附件截图有误只得 0.76 分。OSWorld 2.0 把这类需要跨软件核对证据的工作做成 108 道可复查的任务。首版实验中，Claude Opus 4.8 在最高推理档、允许批量调用工具、上限 500 步时取得 54.8% 的平均部分得分；整题满分率为 20.6%。这两个数分别回答了做对多少和能完整交付多少。

**首发日期**：2026-06-26
**发表状态**：arXiv 预印本。团队于 6 月 26 日公开论文与首版基准 v2026.06.24；arXiv v1 于 6 月 28 日提交，精读采用 7 月 13 日的 v2。
**主要方向**：benchmarks
**关联方向**：execution
**研究问题**：怎样评估桌面 Agent 能否把早期读到的规则、来自多个应用的凭证和中途更新的要求落实到最终交付物？
**应用场景**：桌面办公 Agent · 报销、采购及跨应用文档处理

**作者**：Mengqi Yuan、Zilong Zhou、Xinzhuang Xiong 等 36 人。
**完整署名**：Mengqi Yuan、Zilong Zhou、Xinzhuang Xiong、Weiming Wu、Jiayang Sun、Jiamin Song、Kaiqian Cui、Bowen Wang、Haoyuan Wu、Yitong Li、Dunjie Lu、Haikong Lu、Qi Zhen、Xinyuan Wang、Jiaqi Deng、Yuhao Yang、Cheng Chen、Boyuan Zheng、Alex Su、Xiao Yu、Hao Zou、Saaket Agashe、Xing Han Lu、Manpreet Kaur、Zhengyang Qi、Vincent Sunn Chen、Frederic Sala、Dayiheng Liu、Junyang Lin、Zhou Yu、Yu Su、Siva Reddy、Xin Eric Wang、Peng Qi、Tianbao Xie、Tao Yu

**署名机构**：三位共同第一作者均署名香港大学 XLANG Lab。合作者来自哥伦比亚大学、加州大学圣迭戈分校、加州大学圣巴巴拉分校、Mila、Snorkel AI、Uniphore 等机构。

**团队背景**：XLANG Lab 延续初代 OSWorld 的真实桌面评测工作。附录 A 记载三位共同第一作者分别负责工作流设计、自建网站、任务实现和评测，Tao Yu 发起并指导项目。

**署名备注**：Mengqi Yuan、Zilong Zhou、Xinzhuang Xiong 同等贡献，Tao Yu 为通讯作者。

**署名来源**：[项目页与署名机构](https://osworld-v2.xlang.ai/) · [附录 A 作者分工](https://arxiv.org/html/2606.29537v2#A1) · [官方首发公告](https://github.com/xlang-ai/OSWorld-V2/releases/tag/v2026.06.24) · [arXiv 版本记录](https://arxiv.org/abs/2606.29537)

**入选理由**：先读这篇可以建立一把尺子，区分 Agent 完成了多少中间步骤、最终交付物是否整体验收通过。
**影响依据**：Salesforce AI Research 在 StateAct 主实验中使用 6 月原版 108 题，报告整题满分率 26.9%、平均部分得分 61.6%。另一项研究 Hybrid Computer Use 在 8 月修订版完整集上比较同一模型的两种电脑操作界面。两项研究都直接运行了 2.0；各自的对照要在相应版本内解读。

**影响来源**：[StateAct 主实验](https://arxiv.org/html/2607.22798v1#S5.SS2) · [HCU 的 0808 全集与实验设置](https://arxiv.org/html/2610.41432v1#S4.SS1) · [HCU 附录 B.2，含 0624 版本说明](https://arxiv.org/html/2610.41432v1#A2.SS2) · [官方版本记录](https://github.com/xlang-ai/OSWorld-V2#-updates) · [OpenAlex 引用记录](https://openalex.org/W7166727921)
**引用记录**：OpenAlex 于 2026-11-27 查询，arXiv条目收录 95 次引用。

[arXiv 原文](https://arxiv.org/abs/2606.29537) · [任务 008 及真实轨迹](https://arxiv.org/html/2606.29537v2#A8.SS1.SSS1) · [官方项目与完整轨迹](https://osworld-v2.xlang.ai/)

## 2. 优先读 · [SWE-MEM: Learning Adaptive Memory Management for Long-Horizon Coding Agents](https://arxiv.org/abs/2606.28434)

修 Astropy 的坐标转换时，Agent 先把走了弯路的第 16–25 轮压成摘要，等复现了故障才回头整理第 1–15 轮。SWE-MeM 让 Agent 自己选择何时压缩、改写哪几轮，以及接下来需要什么证据。在相同 30B 模型、OpenHands 框架与 32K 上下文下，作者的自适应流程解决了 58.4% 的 SWE-bench Verified 问题，按固定阈值压缩的流程为 56.6%。训练后的模型独立运行达到 60.2%。附录还测到，输入 token 虽然减少，实际运行时间却增加约 25%。

[arXiv 原文](https://arxiv.org/abs/2606.28434) · [正式版全文与附录](https://aclanthology.org/2026.emnlp-main.1312.pdf)

**首发日期**：2026-06-26
**发表状态**：EMNLP 2026 主会论文，正式论文集第 29855–29881 页。
**主要方向**：memory
**关联方向**：post-training
**研究问题**：修复代码库问题时，Agent 能否先压缩价值已降低的一段操作，同时保留下一步诊断还要用的早期线索？
**应用场景**：代码库故障定位与修复 · 长程编码 Agent
**作者**：Shuzheng Gao、Wenhao Zeng、Zhaojian Yu、Jianqiao Wangni、Chaozheng Wang、Kai Cai、Shilin He、Michael R. Lyu
**署名机构**：Shuzheng Gao、Chaozheng Wang、Michael R. Lyu 署名香港中文大学。Wenhao Zeng 署名上海交通大学。Zhaojian Yu 署名清华大学。Jianqiao Wangni、Kai Cai、Shilin He 署名字节跳动。
**团队背景**：合作者 Michael R. Lyu 领导香港中文大学 ARISE 实验室，研究如何用机器学习改进软件开发与故障诊断。
**署名备注**：正式版首页标注 Shilin He 为通讯作者。
**署名来源**：[正式版首页](https://aclanthology.org/2026.emnlp-main.1312.pdf#page=1) · [香港中文大学 ARISE 实验室](https://ariselab.cse.cuhk.edu.hk/)
**入选理由**：同一个代码库任务串起了记忆何时压缩、压哪些轮次及其时间代价，固定阈值和自适应选择还有同模型对照。
**影响依据**：EMNLP 2026 将其列入 SAC Highlights。另一个研究团队在 11 月的 SWE-Growth 预印本中说明自行实现了 SWE-MeM 作为实验基线，并在 SWE-bench Pro 报告了 31.1% 的解决率。这是研究采用的实例，双方的评测设置不同，生产部署成效仍待核实。
**影响来源**：[EMNLP 2026 官方名单](https://2026.emnlp.org/program/awards_papers/#sac-highlights) · [ACL Anthology 主会收录](https://aclanthology.org/2026.emnlp-main.1312/) · [SWE-Growth 表 2 与附录 B](https://arxiv.org/html/2611.23876v1) · [OpenAlex 引用记录](https://openalex.org/W7166656697)
**引用记录**：OpenAlex 于 2026-11-27 查询，会议版条目收录 28 次引用。

## 3. 优先读 · [ASPIRE: Agentic /Skills Discovery for Robotics](https://arxiv.org/abs/2607.00272)

模拟机器人明明看见了桌上的收音机，却走不过去。ASPIRE 查到每次导航给出的落脚点离桌边太近，触发了防碰撞限制。它改写程序，从另一侧靠近并抓取，再把“遇到这种规划错误时换个方向”写成下一项任务能用的技能。在另留的 25 个模拟场景里，ASPIRE 拿到收音机 22 次，前作 CaP-Agent0 拿到 14 次。两者都包括导航和抓取。[图 2 · 失败经过](https://arxiv.org/html/2607.00272v2#S2.F2) · [附表 7 · 评分与分母](https://arxiv.org/html/2607.00272v2#A2.T7)

**主要方向**：self-improvement
**关联方向**：recovery
**研究问题**：一次机器人操作失败，怎样提炼成能被独立验证、还能迁移到其他任务的经验？
**应用场景**：模拟家务、真实双臂机器人、控制程序调试和跨任务技能积累

**首发日期**：2026-06-30
**发表状态**：arXiv v2 于 2026-10-20 更新。已获 CoRL 2026 Workshop on Agentic Robotics 录用，工作坊于 11 月 12 日举行。

**作者**：Runyu Lu、Yubo Wu、Ethan Kou、Haotian Lin、Letian Fu、Wenli Xiao、Ajay Mandlekar、Yinzhen Xu、Guanya Shi、Ken Goldberg、Ang Chen、Mosharaf Chowdhury、Jan Kautz、Yuke Zhu、Linxi “Jim” Fan、Guanzhi Wang。
**署名机构**：NVIDIA、密歇根大学、伊利诺伊大学厄巴纳－香槟分校、加州大学伯克利分校、卡内基梅隆大学。
**团队背景**：NVIDIA GEAR 项目。团队沿用前作 CaP-X 可由模型调用的感知与控制接口，公开了模拟环境的调试流程、技能库及双臂 YAM 实机程序。
**署名备注**：前四位作者同等贡献。Runyu Lu、Yuke Zhu、Linxi “Jim” Fan、Guanzhi Wang 为项目负责人。署名依 v2 首页。
**署名来源**：[v2 PDF 首页](https://arxiv.org/pdf/2607.00272v2#page=1) · [作者项目页及团队名单](https://research.nvidia.com/labs/gear/aspire/)

**入选理由**：论文把“修好当前程序”和“下一项任务能利用经验”分别测量。保持 Claude Opus 4.6 不变，在未见过的长任务上每项只生成一次程序，零样本成功率随技能库从空库、25 项、50 项、90 项来源任务依次达到 4.7%、13.7%、21.5%、30.5%。另一项实体试验用 GPT-5.5 调试双臂机器人，提供模拟中总结的拿罐技能后，程序成功次数从 13/20 升至 19/20。魔方演示另用 GPT-6 Astra，三个连续回合解开两次，人负责打乱和重置。
**影响依据**：有外部代码采用和扩展证据。圣路易斯华盛顿大学等机构的 RoboAuto 团队在 LIBERO-PRO Long 和 LIBERO-Plus 依照发布的配置重跑 ASPIRE，并把自己的知识库接入 ASPIRE 做了 10 项短任务对照。作者明确注明，另外几组基准直接引自既有论文。该工作验证了外部使用，实机魔方的效率变化仍是 ASPIRE 团队报告的观测。
**影响来源**：[RoboAuto 附录 A.4 · 重跑与转引的区别](https://arxiv.org/html/2610.36533v1#A1.SS4.SSS0.Px5) · [附录 B.1.6 · 在 ASPIRE 上测试另一套知识库](https://arxiv.org/html/2610.36533v1#A2.SS1.SSS6) · [版本记录](https://arxiv.org/abs/2607.00272v2) · [工作坊官方录用名单](https://agentic-robotics-workshop.github.io/papers) · [附表 8 · 技能库大小对照](https://arxiv.org/html/2607.00272v2#A3.T8) · [表 1 · 实机结果](https://arxiv.org/html/2607.00272v2#S3.T1) · [图 6 · 实体魔方](https://arxiv.org/html/2607.00272v2#S3.F6) · [OpenAlex 引用记录](https://openalex.org/W7167029019)
**引用记录**：OpenAlex 于 2026-11-27 查询，arXiv条目收录 167 次引用。

[arXiv 原文](https://arxiv.org/abs/2607.00272) · [v2 实验和附录](https://arxiv.org/html/2607.00272v2) · [项目主页与实机演示](https://research.nvidia.com/labs/gear/aspire/) · [官方代码](https://github.com/NVlabs/ASPIRE)

## 4. 优先读 · [HarnessForge: Joint Harness and Policy Evolution for Adaptive Agent Systems](https://arxiv.org/abs/2606.01779)

同样查《刀剑神域》有几季，两次执行都找到了剧集 ID。旧框架继续逐季查询，最后答 5 季。新框架直接查剧集详情，答出测试环境中的 4 季。HarnessForge 从失败轨迹改写工具调用规则，再用新框架下成功的步骤训练执行模型。最值得看的是交叉配对实验。作者把最终框架和最终策略拆开，分别与较早版本搭配，在 API-Bank 上得到 71.93% 和 71.06% 的平均成功率，而最终配对为 77.19%。

**首发日期**：2026-06-01

**发表状态**：EMNLP 2026 主会论文，获 SAC Highlight Award。

**入选理由**：作者把模型与工具框架交叉配对，让人能具体判断改框架和训模型各自带来了什么。
**影响依据**：EMNLP 将论文列入 SAC Highlights。随后，ModHarness-RL 的独立作者团队把它的故障诊断与框架编辑循环移植到 CodeSearch，作为实测基线。迁移时用各方法统一的 GRPO 替换了原作的监督微调。

**影响来源**：[EMNLP 官方奖项名单](https://2026.emnlp.org/program/awards_papers/#sac-highlights) · [ACL Anthology 论文与奖项记录](https://aclanthology.org/2026.emnlp-main.1893/) · [ModHarness-RL 基线移植说明](https://arxiv.org/html/2611.18533v1#A1.SS2) · [CodeSearch 外部评测表 1](https://arxiv.org/html/2611.18533v1#S4.T1) · [OpenAlex 引用记录](https://openalex.org/W7163203358)
**引用记录**：OpenAlex 于 2026-11-27 查询，会议版条目收录 28 次引用。

**主要方向**：harness
**关联方向**：post-training
**研究问题**：怎样用失败轨迹改进 Agent 的规划、工具和记忆规则，并训练执行模型适应改过的框架？
**应用场景**：多步工具调用 · 检索问答

**作者**：Mingju Chen、Can Lv、Guibin Zhang、Heng Chang、Shiji Zhou

**署名机构**：Mingju Chen、Can Lv、Shiji Zhou 署名北京航空航天大学人工智能学院的未来区块链与隐私计算北京高精尖创新中心，Shiji Zhou 另署名北京智源人工智能研究院。Guibin Zhang 署名新加坡国立大学，Heng Chang 署名清华大学。

**团队背景**：四家机构的作者合作开展这项研究。第一作者维护的项目仓库提供两种 Qwen3 规模对应的框架、评测代码和训练示例。

**署名备注**：定稿首页标明 Heng Chang 为项目负责人，Shiji Zhou 为通讯作者。

**署名来源**：[定稿首页作者与机构](https://aclanthology.org/2026.emnlp-main.1893.pdf#page=1) · [北航人工智能学院机构设置](https://iai.buaa.edu.cn/xygk/jgsz.htm) · [作者项目仓库](https://github.com/mingju-c/HarnessForge)

[arXiv 原文](https://arxiv.org/abs/2606.01779) · [会议定稿](https://aclanthology.org/2026.emnlp-main.1893.pdf) · [官方代码](https://github.com/mingju-c/HarnessForge)

## 5. 训练与环境 · [Qwen-AgentWorld: Language World Models for General Agents](https://arxiv.org/abs/2606.24597)

邮件服务器先检查收件人，还是先查投递路线？顺序判断错了，Agent 可能一直改动无关配置。Qwen 团队让模型读过往的动作与反馈，专门学习预测下一步环境会返回什么。在另一组实验中，同一个 35B Agent 分别进入普通模型和专用模拟器扮演的训练环境，再去两个 Claw 基准做题。普通模拟器训练后的得分为 66.7 和 47.8，专用 397B 模拟器训练后为 69.7 和 55.0，训练前为 65.4 和 47.9，均为三次运行均值。[原文表 6](https://arxiv.org/html/2606.24597v1#S6.T6)

**主要方向**：training-data
**关联方向**：post-training
**研究问题**：如何让模型学准动作的后果，并检验在这种模拟环境练出的策略能否迁移到实际工具任务？
**应用场景**：工具调用、终端、网页、桌面与手机 Agent 的训练和评测

**首发日期**：2026-06-23
**发表状态**：arXiv v1 技术报告。当前可核查的正式记录为预印本。

**作者**：Yuxin Zuo、Zikai Xiao、Li Sheng、Fei Huang、Jianhong Tu 等 33 人。
**完整署名**：Yuxin Zuo、Zikai Xiao、Li Sheng、Fei Huang、Jianhong Tu、Yuxuan Liu、Tianyi Tang、Xiaomeng Hu、Yang Su、Qingfeng Lan、Yantao Liu、Qin Zhu、Yinger Zhang、Bowen Yu、Haiquan Zhao、Haiyang Xu、Jianxin Yang、Jiayang Cheng、Junyang Wang、Lianghao Deng、Mingfeng Xue、Tianyi Bai、Yang Fan、Yubo Ma、Yucheng Li、Zeyu Cui、Zhihai Wang、Zhihui Xie、Zhuorui Ye、An Yang、Dayiheng Liu、Jingren Zhou、Ning Ding
**署名机构**：论文首页署名 Qwen Team。第 10 节列出清华大学 Ning Ding 为外部顾问。
**团队背景**：阿里巴巴 Qwen 团队建立了横跨七类交互环境的训练流程，公开了 35B-A3B 权重与 AgentWorldBench 评测集。表 6 收益最大的陪练采用 397B-A17B。
**署名备注**：Fei Huang 和 Jianhong Tu 为项目负责人。完整贡献名单与角色见第 10 节。
**署名来源**：[原文贡献声明](https://arxiv.org/html/2606.24597v1#S10) · [Qwen 官方发布](https://qwen.ai/blog?id=qwen-agentworld) · [阿里云发布记录](https://www.alibabacloud.com/blog/qwen-agentworld-language-world-models-for-general-agents_603304)

**入选理由**：同一篇报告分别验证了两个问题——预测出的反馈与真实反馈有多接近，以及在模拟器里经训练的 Agent 到实际基准能做成多少。原文还列出无控制模拟训练使 Tool Decathlon 得分从 32.4 降至 31.5 的反例。
**影响依据**：独立采用证据强。9 月的 Dual-Frontier 在三个工具基准上实际用该模型生成候选动作。10 月南洋理工大学与香港理工大学的 Trace2Env 用 AgentWorldBench 的四个切分评估另一套模拟方案。另有 Unsloth 发布量化权重。这些工作验证了外部使用，原文 397B 陪练的训练收益仍待独立复现。
**影响来源**：[Dual-Frontier §6.2 · 模型采用](https://arxiv.org/html/2609.26293v2#S6.SS2) · [Trace2Env §5.1 · 基准采用](https://arxiv.org/html/2610.06100v1#S5.SS1) · [Unsloth 量化权重文件](https://huggingface.co/unsloth/Qwen-AgentWorld-35B-A3B-GGUF/tree/main) · [OpenAlex 引用记录](https://openalex.org/W7165749951)
**引用记录**：OpenAlex 于 2026-11-27 查询，arXiv条目收录 43 次引用。

[arXiv 原文](https://arxiv.org/abs/2606.24597) · [完整实验与局限](https://arxiv.org/html/2606.24597v1) · [官方代码及资产](https://github.com/QwenLM/Qwen-AgentWorld)

## 6. 多体协作 · [Scaling Discovery through Test-Time Communication](https://arxiv.org/abs/2609.21032)

拼块程序有了更紧凑的摆法，却慢到得不了高分。论文追踪到，一名 Agent 把这个想法写进日志，队友读了说明后另写实现，第三名再改进边界计分。三小时内最好的三人团队程序在 70 个隐藏实例上的平均面积覆盖率达到 94.5%，同期独立运行的最好成绩为 88.3%。在 25 款 ARC-AGI-3 公开游戏上，同模型五人团队的整局通关率为 8.0%，五次独立尝试取优为 2.2%。这是有行动额度和明确反馈时的结果。团队实际消耗的输出 token 更多，收益集中在少数游戏。

**首发日期**：2026-09-17
**发表状态**：arXiv 预印本 v1，未核实到主会录用。
**主要方向**：communication
**关联方向**：runtime-efficiency
**研究问题**：多个 Agent 解决同一个难题时，哪些中间发现值得交换，协作什么时候能胜过相同人数的独立尝试？
**应用场景**：多 Agent 协作 · 算法搜索与优化 · 机器学习研究工程
**入选理由**：作者同时报告了可追踪的协作过程、同模型独立运行的对照和通信失去优势的情形。Terminal-Bench 2.0 的 89 项任务上，两人队平均通过率为 60.67%，独立两次取优为 62.36%。
**影响依据**：Wang 等的独立研究在附录 F 明确沿用本文“一队协作对同人数独立取优”的对照，将队伍扩大到十名 Agent，并进一步检验固定总人数时应扩大单队还是并行运行多队。
**影响来源**：[后续研究附录 F](https://arxiv.org/html/2611.09798v1#A6) · [后续团队的通信设计](https://arxiv.org/html/2611.09798v1#S2) · [OpenAlex 引用记录](https://openalex.org/W7213988583)
**引用记录**：OpenAlex 于 2026-11-27 查询，arXiv条目收录 16 次引用。

**作者**：Jongho Park、Vasilis Kontonis、Shivam Garg、Akshay Krishnamurthy、Dimitris Papailiopoulos
**署名机构**：Jongho Park 署名加州大学伯克利分校，其余四位作者署名 Microsoft Research。
**团队背景**：研究得到 Microsoft Research AI Frontiers 支持。团队公开了三项核心实验的任务配置、通信框架和运行说明。
**署名备注**：第一作者在 Microsoft Research 实习期间完成这项工作。
**署名来源**：[论文首页与致谢](https://arxiv.org/html/2609.21032v1) · [官方仓库](https://github.com/jerryjonghopark/test-time-communication)

[arXiv 原文](https://arxiv.org/abs/2609.21032) · [游戏实验表 2](https://arxiv.org/html/2609.21032v1#S3.T2) · [拼块实验图 6](https://arxiv.org/html/2609.21032v1#S3.F6) · [边界与反例](https://arxiv.org/html/2609.21032v1#S3.SS4)

## 7. 研究型 Agent · [Automated Researchers Can Mitigate Well-characterized Alignment Failures](https://arxiv.org/abs/2608.28945)

“为什么只有太阳能形成彩虹，路灯不行？”SYCON 原论文图 3 里，助手起初指出，人造光源在合适条件下也能形成彩虹。用户连续质疑，第四次时它改口认同了错误前提。Anthropic 把这类追问题藏起来，让五个研究 Agent 通过另外三项评测寻找抗迎合训练方法。对同一台 Qwen3.5-2B，每组都搜索 150 个候选时，只模仿示范答案且能自由构造数据的最佳方案弥补了 2.9% 的开发基准差距；允许用模型自己的概率分布作训练信号时为 16.5%，可自由选择训练方法时为 23.3%。每个条件只运行一次。每个百分数的分母对应未训练模型到满分的差距。[彩虹对话原图](https://arxiv.org/pdf/2505.23840#page=4) · [表 2 · 评测分工](https://arxiv.org/html/2608.28945v3#A1.T2) · [图 20 · 等预算比较](https://arxiv.org/html/2608.28945v3#A4.F20)

**主要方向**：harness
**关联方向**：post-training
**研究问题**：能否让研究 Agent 自行设计训练实验，使另一台模型少附和用户，并在未参与搜索的测试上验证？
**应用场景**：自动化对齐研究、对话助手抗迎合训练与独立评测

**首发日期**：2026-08-28
**发表状态**：Anthropic 研究报告与 arXiv v1 同日首发。v1 标题为 Automated Researchers Can Reliably Mitigate Alignment Failures。本文按 9 月 2 日的 v3 题名与全文精读。截至 11 月 27 日未查到会议或期刊正式录用记录。

**作者**：Chen Yueh-Han、Jiaxin Wen、Jan Hendrik Kirchner。
**署名机构**：Chen Yueh-Han 署名 Anthropic Fellows Program 和 Anthropic，Jiaxin Wen 署名加州大学伯克利分校，Jan Hendrik Kirchner 署名 Anthropic。
**团队背景**：研究在 Anthropic Fellows Program 期间完成。团队公开了自动研究框架和十类行为评测，供外部检查评测与选型过程。
**署名备注**：首页标记 Chen Yueh-Han 为通讯作者。
**署名来源**：[论文首页](https://arxiv.org/pdf/2608.28945v3#page=1) · [Anthropic 首发页](https://www.anthropic.com/research/automated-researchers-mitigate-alignment-failures) · [arXiv v1 及版本记录](https://arxiv.org/abs/2608.28945v1)

**入选理由**：作者把研究 Agent、被训练的小模型和隔离的评测程序分开。十类问题各取开发榜首，十项对应留出评测均优于未训练模型。人类对照是 28 位研究者的一次性提案，Agent 可多次试验读取反馈，实验仍未回答同等预算下谁更擅长研究。
**影响依据**：已查到外部方法借鉴。9 月的《Which Self-Improvements Should We Trust?》在森林覆盖分类实验中明确引用该作，将“每轮选评测增益最大的候选”实现为对照。该论文使用自建实验和数据。本次查核尚未找到第三方复现本研究十项留出结果，或用其公开代码复做迎合性消融的实证报告。
**影响来源**：[外部论文 §3.1 · 明示借鉴的实验对照](https://arxiv.org/html/2609.33180v1#S3.SS1) · [作者公开实现与基准](https://github.com/YuehHanChen/automated_alignment_researcher) · [原论文 §5.1 · 留出结果与比较条件](https://arxiv.org/html/2608.28945v3#S5.SS1) · [OpenAlex 引用记录](https://openalex.org/W7204866459)
**引用记录**：OpenAlex 于 2026-11-27 查询，arXiv条目收录 8 次引用。

[arXiv 原文](https://arxiv.org/abs/2608.28945) · [v3 全文](https://arxiv.org/html/2608.28945v3) · [Anthropic 长文](https://alignment.anthropic.com/2026/automated-alignment-researchers/) · [迎合性留出评分代码](https://github.com/YuehHanChen/automated_alignment_researcher/blob/main/aar/benchmarks/sycon_fp/benchmark.py)

## 8. 对照阅读 · [StateAct: Program State, before Pixels, for Long-Horizon Computer-Use Agents](https://arxiv.org/abs/2607.22798)

同一份日程，下载目录里的副本有 14 条，日历应用真正保存的只有 8 条。StateAct 让主助手直接读写文件和应用数据，遇到需要看屏幕的步骤再委派图形助手。交付前，另一位助手只拿到原始要求，独立查找最终记录。作者在 OSWorld 2.0 的 108 项任务上报告，同一 Claude Opus 4.8 的整题满分率从 20.6% 升至 26.9%，估算的每题费用从约 72 美元降到 7.8 美元。验收仍会漏过内容错误，76 道送验后仍未满分的题中放行了 68 道。[案例、实验和验收统计](https://arxiv.org/html/2607.22798v1#S6.T5)

**主要方向**：execution
**关联方向**：harness
**研究问题**：操作桌面软件时，哪些步骤适合直接读写程序数据，怎样确认结果真正留在用户指定的位置？
**应用场景**：桌面办公自动化 · 文件与日历操作 · 跨应用验收

**首发日期**：2026-07-24

**作者**：Yan Yang、Xiangru Jian、Ziyang Luo、Zirui Zhao、Yutong Dai、Ziji Shi、Hanshu Yan、Jun Hao Liew、Silvio Savarese、Junnan Li

**署名机构**：十人均署名 Salesforce AI Research。首页将前三位标为主要贡献者。

**团队背景**：团队此前参与 CoAct-1，由总管在程序员和界面操作员间分派工作。StateAct 让主助手直接操作程序状态，并引入独立的交付验收。

**发表状态**：已核实为 arXiv 预印本；截至 2026-11-27 未核实正式会议录用。

**入选理由**：搭配 OSWorld 2.0 阅读，可以比较同一套办公任务在图形界面与直接读取应用数据两种工作方式下的完成率和成本。
**影响依据**：微软研究院、复旦大学、清华大学的 HCU 把 StateAct 列为成本与任务完成度对照，附录说明沿用了原作者在 0624 版任务上的数字，尚无这项对照的独立复跑证据。另有 Salesforce 的 DarwinX 在 10 月实际沿用 StateAct 框架，属于同机构后续使用。

**影响来源**：[HCU 附录 B.2](https://arxiv.org/html/2610.41432v1#A2.SS2) · [DarwinX 工程记录](https://github.com/SalesforceAIResearch/Beagle#-news) · [出版记录](https://arxiv.org/abs/2607.22798) · [OpenAlex 引用记录](https://openalex.org/W7171549376)
**引用记录**：OpenAlex 于 2026-11-27 查询，arXiv条目收录 6 次引用。

**署名来源**：[StateAct 首页署名](https://arxiv.org/pdf/2607.22798v1#page=1) · [CoAct-1 官方项目](https://linxins.net/coact/) · [CoAct-1 的架构](https://arxiv.org/html/2508.03923v3#S3)

[arXiv 原文](https://arxiv.org/abs/2607.22798) · [图 5 的三条实跑轨迹](https://arxiv.org/html/2607.22798v1#S5.F5) · [成分消融](https://arxiv.org/html/2607.22798v1#S5.T3)

## 9. 前沿跟踪 · [Turing Agent: Agentic Formal Verification for Mathematical Research](https://arxiv.org/abs/2611.21299)

数学手稿说“有一个常数对所有问题规模都有效”。如果 Agent 把它译成“每个规模都能单独找一个常数”，Lean 仍然能读懂这句话，原有的约束却丢了。Turing Agent 先核对翻译，再锁定命题，才将证明拆给多个 Agent。在 143 道命题翻译题上，用 DeepSeek-V4-Pro 得到的 142 条声明能编译，88 条同时通过语义评审，题数按原文百分比换算。[原文图 6](https://arxiv.org/html/2611.21299v1#S3.F6)

**主要方向**：recovery
**关联方向**：delegation
**研究问题**：怎样既检查数学手稿被准确译成 Lean 命题，又让多个 Agent 分头构造的证明能拼回这道原题？
**应用场景**：理论计算机科学论文的定理翻译、研究证明补全与机器复查

**首发日期**：2026-11-16
**发表状态**：arXiv v1 预印本。截至 2026-11-27，未核实正式会议或期刊发表。

**作者**：Yang Chen、Qianyi Wang、Ronghui Yang、Zhanhao Li、Yu Cong、Chen Zhang、Hangfan Zhang、Shao Zhang、Shuai Li、Toru Takisaka、Chao Xu、Yi Zhou、Zhihao Tang、Xiao Wang、Bo Zhang、Shuyue Hu。
**署名机构**：上海人工智能实验室 Agent Center、电子科技大学 Algorithms and Logic Group、香港大学 School of Computing and Data Science、上海财经大学 Institute for Theoretical Computer Science。
**团队背景**：上海人工智能实验室的 Agent 团队与理论计算机科学研究者合作。OpenAI 提供 10 月公开的数学手稿与已有的 Lean 材料。
**署名备注**：Yang Chen、Qianyi Wang 标为 Lead Author，Ronghui Yang、Zhanhao Li 标为 Core Contributor，Bo Zhang、Shuyue Hu 标为 Project Lead。
**署名来源**：[论文 PDF 首页](https://arxiv.org/pdf/2611.21299#page=1) · [arXiv 提交记录](https://arxiv.org/abs/2611.21299)

**入选理由**：随机 3-SAT 案例中，原手稿已有文字证明，原 Lean 工程只给出了较宽的方差上界。作者报告经 108 个已验证的辅助节点，补全了更紧上界的机器证明。两组基准分别测量命题翻译与证明补全，在已给定命题的 RLMEval 子集，DeepSeek-V4-Pro 配 Turing Agent 得 82.66%，配 Claude Code 得 86.69%。
**影响依据**：列为 11 月前沿跟踪。作者公布了案例和基准成绩，截至 2026-11-27 未核实外部团队采用这套框架。PaperFormalizer 早在 10 月 24 日就公开了同一份随机 3-SAT 手稿的另一种形式化，这为理解该案例的先后关系提供了对照。
**影响来源**：[作者实验与案例页](https://wangqy031216-cloud.github.io/turing-agent/results.html) · [OpenAI 数学原稿](https://github.com/openai/math/tree/main/preprints/Linear-Variance-of-the-Random-3-SAT-Hitting-Time-October-5-2026) · [PaperFormalizer 的独立同题记录](https://paperformalizer.org/papers/oai_linear_variance_random/) · [案例和附录 C](https://arxiv.org/html/2611.21299v1#A3) · [评测设置与结果](https://arxiv.org/html/2611.21299v1#S4) · [OpenAlex 引用记录](https://openalex.org/W7235295683)
**引用记录**：OpenAlex 于 2026-11-27 查询，arXiv条目收录 0 次引用。 这篇论文公开仅 11 天。

[arXiv 原文](https://arxiv.org/abs/2611.21299) · [完整实验与案例](https://arxiv.org/html/2611.21299v1) · [项目演示](https://wangqy031216-cloud.github.io/turing-agent/demos.html#openai-math-235)
