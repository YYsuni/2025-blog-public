## 1、前期准备  
  
在开始部署之前，您需要准备以下资源：  
  
- **EdgeOne CDN账号**（可选，用于网站加速。如使用InfinityFree提供的免费域名，国内访问速度较慢）  
- **InfinityFree账号**（免费主机服务商）  
- **域名**（可选，也可使用InfinityFree平台提供的免费域名）  
  
> ⚠️ **注意**
>
> 使用免费域名虽然成本为零，但在国内访问速度和稳定性方面可能存在限制。建议有条件的用户购买独立域名以获得更好的用户体验。
  
  
## 2、平台介绍  
  
### InfinityFree平台介绍  
  
> 🔗 **[InfinityFree](https://www.infinityfree.com/)** — 提供免费PHP主机服务，支持MySQL数据库，适合WordPress等动态网站部署
  
  
InfinityFree 是一个知名的免费虚拟主机服务商，提供以下特性：
- 约 5 GB 磁盘空间 和 大额度流量（受每日访问次数和资源使用限制）
- 支持 PHP 8.x 和 MySQL 数据库
- 免费 SSL 证书（支持 Let's Encrypt）
- 自带 VistaPanel 控制面板（类似 cPanel）
- 支持绑定 自定义域名 和创建子域名

### EdgeOne介绍  
  
> 🔗 **[EdgeOne](https://edgeone.ai)** — 腾讯云提供的边缘计算和CDN加速服务
  
  
EdgeOne是腾讯云的边缘计算平台，主要优势：  
  
- 针对中国大陆网络环境优化  
- 智能路由和加速  
- DDoS防护和安全防护  
- 支持动态和静态内容加速  
  
## 3、EdgeOne账号注册  
  
<details>
<summary>EdgeOne注册详细步骤</summary>

1. 访问 [EdgeOne官网](https://edgeone.ai/)  
2. 点击"立即注册"按钮  
3. 填写手机号码并获取验证码  
4. 设置登录密码  
5. 完成实名认证（企业或个人）  
6. 激活账号并登录控制台  
  
</details>  
  
![EdgeOne注册界面](https://img.131714.xyz/file/blog/Article/infinityfree/Infinity1.webp)  
  
> ℹ️ **提示**
>
> EdgeOne目前不提供免费额度，但最近有活动可以获取免费套餐。访问 [**_活动网址_**](https://edgeone.ai/get-free-plan?from=marketing_banner) 进行测速分享可以获得两个免费套餐。
  
  
## 4、InfinityFree账号注册  
  
<details>
<summary>InfinityFree注册详细步骤</summary>

1. 访问 [InfinityFree官网](https://infinityfree.net)  
2. 点击"Create Account"  
3. 填写邮箱地址和密码  
4. 验证邮箱（检查垃圾邮件文件夹）  
5. 登录客户端面板  
6. 创建新的主机账户  
  
</details>  
  
![InfinityFree注册界面](https://img.131714.xyz/file/blog/Article/infinityfree/Infinity2.webp)  
  
> ✅ **成功**
>
> 注册成功后，您将获得一个免费的子域名，格式通常为：yourusername.infinityfreeapp.com
  
  
## 5、InfinityFree详细安装WordPress教程  
  
<details>
<summary>WordPress安装步骤图解</summary>

### 步骤1：创建主机账户  
![创建主机账户](https://img.131714.xyz/file/blog/Article/infinityfree/Infinity3.webp)  
  
### 步骤2：选择计划  
![选择计划](https://img.131714.xyz/file/blog/Article/infinityfree/Infinity4.webp)  
  
### 步骤3：选择域名  
![选择域名](https://img.131714.xyz/file/blog/Article/infinityfree/Infinity5.webp)  
  
### 步骤4：打开管理界面  
![打开管理界面](https://img.131714.xyz/file/blog/Article/infinityfree/Infinity6.webp)  
  
### 步骤5：访问控制面板  
![访问控制面板](https://img.131714.xyz/file/blog/Article/infinityfree/Infinity7.webp)  
  
### 步骤6：安装WordPress  
![安装WordPress](https://img.131714.xyz/file/blog/Article/infinityfree/Infinity8.webp)  
  
### 步骤7：配置WordPress  
![配置WordPress](https://img.131714.xyz/file/blog/Article/infinityfree/Infinity9.webp)  
![完成安装](https://img.131714.xyz/file/blog/Article/infinityfree/Infinity10.webp)  
  
</details>  
  
### 验证安装结果  
  
安装完成后，使用平台提供的域名访问您的网站：  
  
![WordPress前台界面](https://img.131714.xyz/file/blog/Article/infinityfree/Infinity11.webp)  
  
要访问后台管理界面，在域名后添加 `/wp-admin`，使用管理员账户登录：  
  
![WordPress后台界面](https://img.131714.xyz/file/blog/Article/infinityfree/Infinity12.webp)  
  
> ⚠️ **注意**
>
> 如果您已经在其他地方部署过WordPress，可以将主题文件和数据库文件迁移过来。
  
  
## 6、配置EdgeOne CDN加速  
  
> ⚠️ **注意**
>
> EdgeOne不提供免费使用，但最近有活动可以获取免费套餐。访问 [**_活动网址_**](https://edgeone.ai/get-free-plan?from=marketing_banner) 进行测速分享可以获得两个免费套餐。
  
  
### 6.1 添加站点  
  
> ℹ️ **提示**
>
> 需要使用自己购买的一级域名，否则无法添加站点。目前免费域名无法添加，EdgeOne需要验证域名归属权。
  
  
1. 登录EdgeOne控制台  
2. 点击"添加站点"  
3. 输入您的域名  
4. 选择获得的免费套餐  
5. 完成站点添加  
  
### 6.2 域名配置流程  
  
<details>
<summary>EdgeOne域名配置详细步骤</summary>

#### 步骤1：添加域名  
![添加域名](https://img.131714.xyz/file/blog/Article/infinityfree/Infinity13.webp)  
  
#### 步骤2：DNS配置  
![DNS配置](https://img.131714.xyz/file/blog/Article/infinityfree/Infinity14.webp)  
  
#### 步骤3：HTTPS配置  
![HTTPS配置](https://img.131714.xyz/file/blog/Article/infinityfree/Infinity15.webp)  
  
</details>  
  
### 6.3 WordPress站点地址配置  
  
在WordPress后台管理界面，将站点地址和WordPress地址改为您的自定义域名：  
  
![WordPress地址配置](https://img.131714.xyz/file/blog/Article/infinityfree/Infinity16.webp)  
  
### 6.4 加速效果对比  
  
配置EdgeOne CDN前后的访问速度对比：  
  
**配置前（直接访问）：**  
![配置前速度](https://img.131714.xyz/file/blog/Article/infinityfree/Infinity17.webp)  
  
**配置后（CDN加速）：**  
![配置后速度](https://img.131714.xyz/file/blog/Article/infinityfree/Infinity18.webp)  
  
> ✅ **成功**
>
> 配置完成后，您的WordPress网站将通过EdgeOne CDN进行全球加速，显著提升访问速度和用户体验！
  
  
## 总结  
  
通过本教程，您已经成功完成：  
  
1. ✅ 注册EdgeOne和InfinityFree账号  
2. ✅ 在免费主机上部署WordPress  
3. ✅ 配置CDN加速服务  
4. ✅ 优化网站性能和安全性  
  
> ℹ️ **提示**
>
> 建议定期备份网站数据，监控网站性能，并根据实际需求调整CDN配置以获得最佳效果。
