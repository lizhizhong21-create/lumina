# gelstrix.com 域名绑定 DNS 操作指南

> 生成时间：2026-12-21 10:26
> 本指南用于把 `gelstrix.com` 的流量从原来的 Shopify 切换到我们部署在 Vercel 上的网站。
> 你只需要照着做一次，之后不用再管。
> **域名购买平台：Hostinger（hostinger.com）→ 直接看第六节的操作步骤；第二节是必须填的记录值。**

---

## 一、当前状态（已由 AI 通过 Vercel 官方接口核对）

| 项目 | 状态 |
|---|---|
| Vercel 项目里的 `gelstrix.com` | 已添加、已验证（verified: true） |
| Vercel 项目里的 `www.gelstrix.com` | 已添加、已验证，并设置为**自动跳转到主域** |
| 最新代码部署 | 成功（READY） |
| **域名 DNS 指向** | **❌ 仍指向 Shopify，还没切到 Vercel** |

**为什么现在访问 `gelstrix.com` 还不是我们的网站？**

因为域名注册商后台的 DNS 记录还指向 Shopify：

- `gelstrix.com` 的 A 记录 = `23.227.38.65`（这是 Shopify 的服务器 IP）
- `www.gelstrix.com` 的 CNAME = `shops.myshopify.com`（这也是 Shopify）

Vercel 侧检测结果为 `misconfigured: true`，意思是「域名归我了，但流量还没指过来」。

**只要把下面 3 条 DNS 记录改好，网站就正式上线。**

---

## 二、要填的 DNS 记录（Vercel 官方给出的精确值，不要自己改）

> 来源：Vercel 官方接口 `/v6/domains/{domain}/config` 返回的 `recommendedIPv4` 和 `recommendedCNAME`。

### 主域名 `gelstrix.com`（在 DNS 里通常写作 `@`）

| 类型 | 名称 / 主机 | 值 / 指向 | 优先级 |
|---|---|---|---|
| A | `@` | `216.198.79.1` | Vercel 首选 |
| A | `@` | `64.29.17.1` | Vercel 首选（第二条） |

> 如果你的域名后台**只能填一条 A 记录**，就只填一条：`76.76.21.21`（Vercel 的备用 IP，同样有效）。
> 两条都填是最优方案，冗余更好、访问更稳。

### 子域名 `www.gelstrix.com`

| 类型 | 名称 / 主机 | 值 / 指向 |
|---|---|---|
| CNAME | `www` | `cname.vercel-dns.com` |

> 这条让 `www.gelstrix.com` 归 Vercel 管理，配合 Vercel 后台已设置的跳转，访问 www 会自动跳到 `gelstrix.com`。
> 注：有些后台要求结尾带点，填 `cname.vercel-dns.com.` 也可以，两者等价。

### 一句话速记（可直接复制）

```
gelstrix.com        A     216.198.79.1
gelstrix.com        A     64.29.17.1
www.gelstrix.com    CNAME cname.vercel-dns.com
```

---

## 三、在 GoDaddy 后台怎么改（一步步照做）

> 判断依据：你的域名名称服务器是 `helios.dns-parking.com` / `aster.dns-parking.com`，这是 GoDaddy 的默认 DNS，所以 DNS 记录大概率在 GoDaddy 后台修改。
> 如果你的域名不是在 GoDaddy 买的，看本文第六节。

1. 打开 <https://www.godaddy.com>，用买域名时的账号登录。
2. 右上角进入 **My Products（我的产品）**。
3. 找到 **Domains（域名）** 这一栏，点 `gelstrix.com` 旁边的 **Manage（管理）**。
4. 往下找到 **DNS Records（DNS 记录）** 区域，点 **Add New Record（添加新记录）** 或 **Manage DNS Records（管理 DNS 记录）**。
5. **先删掉旧记录**（这是指向 Shopify 的，不删会冲突）：
   - 找到类型为 `A`、名称是 `@`、值指向 `23.227.38.65` 的记录 → 删除。
   - 找到类型为 `CNAME`、名称是 `www`、值指向 `shops.myshopify.com` 的记录 → 删除或先留着下一步直接改。
6. **添加主域的两条 A 记录**：
   - 类型选 `A`，名称填 `@`，值填 `216.198.79.1`，点保存。
   - 再点添加：类型 `A`，名称 `@`，值 `64.29.17.1`，保存。
7. **添加 www 的 CNAME 记录**：
   - 类型选 `CNAME`，名称填 `www`，值填 `cname.vercel-dns.com`，保存。
8. 最终后台应该净剩下这 3 条有效记录（其他 Shopify 相关的删除或禁用）。

---

## 四、重要提醒（避免踩坑）

- **不要改名称服务器（Nameserver）**：我们只改 DNS 记录即可，不用把域名整个交给 Vercel 托管。保持 GoDaddy 的默认名称服务器不变，操作最简单、风险最小。
- **如果原来有 Shopify 店铺**：改完后，那个店铺用 `gelstrix.com` 访问会失效——这是正常的、也是我们要的，因为这个域名现在要给新网站用。店铺本身的数据不会丢，只是自定义域名不再指向它。
- **不要删除 Vercel 验证用的 TXT 记录**：如果后台看到有 `_vercel` 开头的 TXT 记录，保留它，不要动。
- **生效需要时间**：DNS 修改通常几分钟到几小时生效，最长可能 24–48 小时。改完后不要着急反复改。

---

## 五、怎么确认成功

1. 等 10–30 分钟后，用浏览器（最好用手机流量或隐身窗口，避开缓存）打开：
   - `https://gelstrix.com` → 应该看到我们的星座网站首页
   - `https://www.gelstrix.com` → 应该自动跳转到 `gelstrix.com`
2.  HTTPS 证书应该是有效的（浏览器地址栏显示锁形图标），Vercel 会自动签发，通常 DNS 生效后几分钟内完成。
3. 告诉 AI「DNS 改好了」，我会用 Vercel 官方接口复查域名状态、证书状态，并确认流量已正确切过来。

---

## 六、在 Hostinger 后台怎么改（你的实际平台，重点看这里）

> 你的域名在 **hostinger.com** 购买。下面是在 Hostinger 的 hPanel 里修改 DNS 的步骤。
> 注意：Vercel 接口检测到名称服务器是 GoDaddy 的 `dns-parking.com`，但域名在 Hostinger 买的话，DNS 记录通常仍可在 Hostinger 面板里改。如果进后台看到提示「域名使用外部名称服务器（External nameservers）」导致无法编辑，把那页截图发我，我判断是不是要去 GoDaddy 改。
> **核心要填的 3 条记录见第二节，不要改值。**

1. 打开 <https://www.hostinger.com>，点右上角 **Login / 登录**，用买域名时的账号登录。
2. 进入 **hPanel（控制面板）**。
3. 左侧菜单点 **Domains（域名）** → 找到 `gelstrix.com` → 点 **Manage（管理）**。
4. 在域名管理页面找到 **DNS Records（DNS 记录）** 区域，点 **Manage DNS Records（管理 DNS 记录）**。
5. **先删掉旧的 Shopify 记录**（不删会冲突）：
   - 找到类型 `A`、名称 `@`、值指向 `23.227.38.65` 的记录 → 删除。
   - 找到类型 `CNAME`、名称 `www`、值指向 `shops.myshopify.com` 的记录 → 删除（下一步会重新加）。
6. **添加 3 条新记录**（点 Add Record / 添加记录）：
   - 类型 `A`，名称填 `@`（或留空代表主域），值填 `216.198.79.1`
   - 类型 `A`，名称填 `@`，值填 `64.29.17.1`
   - 类型 `CNAME`，名称填 `www`，值填 `cname.vercel-dns.com`
7. 如果界面有 **TTL** 选项，填 `300`（5 分钟，加快生效）或保持默认都可以。
8. 点保存。Hostinger 通常几分钟内生效。

### 如果 Hostinger 后台提示「外部名称服务器」

说明 DNS 实际由 GoDaddy 托管，需要去 GoDaddy 改：
1. 打开 <https://www.godaddy.com> 登录（买域名时可能用过 GoDaddy，或域名是从 GoDaddy 转入的）。
2. My Products → Domains → `gelstrix.com` → Manage → DNS Records。
3. 按上面第 5、6、7 步同样的 3 条记录删除旧值、添加新值。
4. 卡住就把后台截图发我，我逐步带做。

---

## 七、如果域名其实在别的平台

告诉我实际是在哪个平台买的（腾讯云 / 阿里云 / Namecheap / Cloudflare 等），
我按那个平台的界面给你逐步操作。核心要填的 3 条记录值不变（见第二节）。

---

## 附：本次操作涉及的关键数据（供核对）

- Vercel 项目：`lumina`（项目 ID `prj_uPSIBNJnE0PWzP9AABi4WmvdZSIg`）
- 当前生产域名别名：`lumina-outstar.vercel.app`（备用访问地址，DNS 切换期间也能用）
- Vercel 推荐 IPv4（rank 1）：`216.198.79.1`、`64.29.17.1`
- Vercel 推荐 IPv4（rank 2，备用）：`76.76.21.21`
- Vercel 推荐 CNAME（rank 1）：`ce3be03d01032159.vercel-dns-017.com.`
- Vercel 推荐 CNAME（rank 2，通用）：`cname.vercel-dns.com.`
- 当前错误指向：`gelstrix.com → 23.227.38.65`（Shopify）、`www → shops.myshopify.com`（Shopify）
