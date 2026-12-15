# 🐧 Ubuntu 26.04 + Windows 双系统部署教程

Ubuntu 26.04 LTS（代号 Resolute Raccoon）是 2026 年 4 月发布的长期支持版本，标准支持到 2031 年。它搭载 Linux 7.0 内核和 GNOME 50 桌面，桌面会话全面切换到 Wayland，`sudo` 和 coreutils 也换成了 Rust 重写版本。日常办公、写代码、跑 AI 工具链都很合适。

这篇教程讲的是在**已装 Windows 的电脑上**再装一个 Ubuntu 26.04，开机时通过 GRUB 菜单选择进哪个系统，两个系统互不影响。

> ⚠️ **先说清楚风险**：双系统唯一真正危险的一步是调整 Windows 分区大小。操作本身很成熟，但只要动分区，就先备份重要文件。公司电脑、被 IT 管控的电脑不要装。

## 📋 1. 准备工作

| 项目 | 要求 |
| --- | --- |
| U 盘 | 8GB 以上（会被清空） |
| 硬盘空间 | Ubuntu 至少留 25GB，日常用建议 80–150GB |
| 内存 | 26.04 桌面版最低 6GB，建议 8GB 以上 |
| 固件 | UEFI（Win11 电脑默认都是，Win10 用 `msinfo32` 看 BIOS 模式是否为 UEFI） |
| 备份 | 重要文件备份到移动硬盘或云盘 |

## 🔐 2. 处理 BitLocker（最容易翻车的一步）

很多 Win11 电脑默认开启了设备加密（BitLocker）。**加密状态下 Ubuntu 安装器无法识别 Windows 分区**，装完还可能让 Windows 索要 48 位恢复密钥。

1. 先查状态：管理员终端执行 `manage-bde -status`，或在「设置 → 隐私和安全性 → 设备加密」里看。
2. 如果加密开着，**先保存恢复密钥**：微软账号在 [aka.ms/myrecoverykey](https://aka.ms/myrecoverykey) 能查到，抄下来或存手机里，不要只存在这台电脑上。
3. 然后**关闭加密**（设备加密开关关掉，或控制面板里「关闭 BitLocker」），等它解密完成，大硬盘可能要一小时以上。
   - 注意：仅仅「暂停保护」没用，分区还是加密的。
4. 双系统装好、两个系统都能正常启动之后，可以再把 BitLocker 打开。

## 💾 3. 在 Windows 里腾出空间

不要在 Ubuntu 安装器里硬缩 Windows 分区，先在 Windows 自己的磁盘管理里做最稳妥：

1. 右键开始菜单 →「磁盘管理」。
2. 右键 C 盘（或空间大的分区）→「压缩卷」。
3. 输入要腾出的空间（例如 102400 MB = 100GB），点压缩。
4. 腾出来的空间显示为「未分配」，**不要新建卷、不要格式化**，就这么放着给 Ubuntu。

> 💡 如果可压缩空间很少，通常是系统还原点或休眠文件占着。可以先关休眠（管理员终端 `powercfg -h off`）再试。

## ⚡ 4. 关闭快速启动

快速启动会让 Windows 关机时处于半休眠状态，分区被锁定，Ubuntu 里读不到 Windows 文件，安装器也可能检测不到 Windows。

「控制面板 → 电源选项 → 选择电源按钮的功能 → 更改当前不可用的设置」，取消勾选「启用快速启动」。

## 💿 5. 下载镜像并制作启动盘

1. 到 [ubuntu.com/download/desktop](https://ubuntu.com/download/desktop) 下载 **Ubuntu 26.04 LTS** 桌面镜像（`ubuntu-26.04-desktop-amd64.iso`，约 6GB）。国内下载慢可以用清华、中科大镜像站，文件名一致即可。
2. 校验一下 SHA256（官网下载页有提供），和镜像站的 `SHA256SUMS` 对得上再用。
3. 用 [Rufus](https://rufus.ie) 写 U 盘：
   - 分区类型选 **GPT**，目标系统 **UEFI**；
   - 写入方式选 ISO 模式即可；
   - U 盘里的数据会被清空，提前拷走。

## 🚀 6. 从 U 盘启动

1. 插上 U 盘重启，开机时按启动菜单键（常见 F12、F8、Esc，联想 F12、华硕 F8、惠普 F9、戴尔 F12）。
2. 选带 `UEFI:` 前缀的 U 盘项。
3. 进入 GRUB 菜单选 **Try or Install Ubuntu**。
4. **安全启动（Secure Boot）不用关**，Ubuntu 的引导程序有签名，可以直接启动。少数 NVIDIA 显卡装第三方驱动时安装器会让你设一个 MOK 密码，记住它，重启时按提示输入即可。

> 💡 如果按了启动键没反应，多半是 Windows 启动太快。可以在 Windows 里按住 Shift 点「重启」→「疑难解答 → 高级选项 → UEFI 固件设置」，进去把 U 盘调到启动顺序第一位。

## 🛠️ 7. 安装 Ubuntu（关键一步）

安装器流程依次是：语言 → 键盘布局 → 联网 → 安装类型（默认集合 / 扩展集合）→ **磁盘设置**。

磁盘设置这一步务必看清：

- ✅ 选 **「与 Windows 共存安装 Ubuntu」**（Install Ubuntu alongside Windows Boot Manager）。因为前面已经腾好了未分配空间，安装器会直接用那块空间。
- ❌ **不要选「清除整个磁盘」**，那会把 Windows 和所有文件删光。
- 如果出现拖动滑杆调整分区大小，说明它准备自己缩 Windows 分区——先核对两侧大小再继续，最好还是退回第 3 步在 Windows 里腾空间。

想自己控制分区（比如单独分 `/home`）可以选「手动分区」，UEFI 机器的推荐布局：

| 挂载点 | 大小 | 文件系统 | 说明 |
| --- | --- | --- | --- |
| `/boot/efi` | 用现有的 EFI 分区 | FAT32 | **不要格式化**，和 Windows 共用 |
| `/` | 50GB 以上 | ext4 | 系统和软件 |
| `/home` | 剩余空间 | ext4 | 个人文件，重装系统可保留 |
| swap | 可不分 | — | 26.04 默认用 swapfile |

> ⚠️ 手动分区时如果确认页面写着要格式化 NTFS 或 FAT32 的 EFI 分区，立刻返回，说明选错了。

关于加密：26.04 安装器支持 **TPM 全盘加密**（开机不用输密码）。双系统场景建议先不开，排查问题更简单；要开的话务必把恢复密钥抄下来保存好。

后面设置时区、用户名密码，等安装完成重启，拔掉 U 盘。

## 🎉 8. 首次启动与 GRUB 菜单

重启后会出现 GRUB 菜单，默认第一项是 Ubuntu，下面有 **Windows Boot Manager**，方向键选择、回车进入。什么都不按，几秒后自动进 Ubuntu。

想改默认进 Windows 或调整等待时间，编辑 `/etc/default/grub`：

```bash
sudo nano /etc/default/grub
# GRUB_DEFAULT=0          改成 Windows 那一项的序号（从 0 数）
# GRUB_TIMEOUT=10         菜单等待秒数
sudo update-grub
```

## 🔧 9. 装好之后建议做的事

```bash
# 更新系统
sudo apt update && sudo apt upgrade

# 常用工具
sudo apt install git curl vim htop
```

- **显卡驱动**：26.04 移除了「软件和更新」图形工具，NVIDIA 驱动用命令装：`sudo ubuntu-drivers install`，装完重启。
- **中文输入法**：设置 → 键盘 → 输入源，添加「汉语（智能拼音）」。
- **时间差 8 小时**：双系统经典问题，Windows 和 Linux 对硬件时钟理解不同。在 Ubuntu 里执行一次即可：

```bash
timedatectl set-local-rtc 1 --adjust-system-clock
```

- **访问 Windows 文件**：文件管理器左侧能直接看到 Windows 分区，点开就能读写（前提是关了快速启动和 BitLocker，或者已解锁）。

## ❓ 10. 常见问题

**安装器里没有「与 Windows 共存」选项**
多半是 BitLocker 还开着、快速启动没关导致 Windows 分区被锁定，或没有未分配空间。回 Windows 逐项检查，完全关机（不是重启）后再进安装器。

**装完直接进 Windows，没有 GRUB 菜单**
进 BIOS 把启动顺序里 `ubuntu` 这一项调到第一位；还不行就用 U 盘进试用系统，跑一遍 Boot Repair。

**进 Windows 时要求输入 BitLocker 恢复密钥**
输入第 2 步保存的 48 位密钥，一般只问一次。这就是为什么一定要提前保存。

**想卸载 Ubuntu**
在 Windows 磁盘管理里删掉 Ubuntu 的分区，把空间扩展回 C 盘；再进 BIOS 把启动项改回 Windows Boot Manager。注意顺序别反，先改启动项再删分区更稳妥。

## ✅ 总结

双系统的顺序记住这条线就行：**备份 → 关 BitLocker 并保存恢复密钥 → Windows 里压缩分区 → 关快速启动 → U 盘启动 → 与 Windows 共存安装**。每一步都不难，翻车基本都翻在跳过了前面的准备。装好之后一台电脑两个系统，写代码用 Ubuntu，游戏和办公软件用 Windows，各取所长。
