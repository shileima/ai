# 中文 Commit 信息

## 推荐格式

```
chore: 更新 OpenAI 模型引用并添加新文档

- 将所有示例项目中的模型从 gpt-4o 更新为 gpt-4o-mini（129 个文件）
- 为所有 Next.js 项目添加模块解析配置（transpilePackages 和 webpack alias）
- 为多个 API 路由添加 Authorization 请求头支持
- 修复 UI messages 到 Model messages 的转换问题
- 修复 FastAPI 的 422 错误（消息格式转换）
- 修复 hydration 错误（Toaster 组件位置）
- 添加 ROUTES.md 文档记录所有路由页面访问方式
- 添加 CHANGELOG_V1.md 记录代码改动和向后兼容性分析

影响范围：
- 11 个 Next.js 示例项目的配置更新
- 4 个 API 路由添加认证支持
- 129 个文件更新模型引用
- 2 个 layout 文件修复 HTML 结构

向后兼容：✅ 完全向后兼容，所有改动为增强性
```

## 使用方式

### 方式 1: 直接使用 git commit -m（单行）

```bash
git commit -m "chore: 更新 OpenAI 模型引用并添加新文档"
```

### 方式 2: 使用多行 commit 信息

```bash
git commit -m "chore: 更新 OpenAI 模型引用并添加新文档" \
  -m "- 将所有示例项目中的模型从 gpt-4o 更新为 gpt-4o-mini" \
  -m "- 为所有 Next.js 项目添加模块解析配置" \
  -m "- 为多个 API 路由添加 Authorization 请求头支持" \
  -m "- 修复消息格式转换和 hydration 错误" \
  -m "- 添加路由文档和变更日志"
```

### 方式 3: 使用编辑器（推荐，支持多行）

```bash
git commit
```

然后在打开的编辑器中输入完整的 commit 信息。

### 方式 4: 从文件读取

```bash
# 将 commit 信息保存到文件
cat > /tmp/commit_msg.txt << 'EOF'
chore: 更新 OpenAI 模型引用并添加新文档

- 将所有示例项目中的模型从 gpt-4o 更新为 gpt-4o-mini
- 为所有 Next.js 项目添加模块解析配置
- 为多个 API 路由添加 Authorization 请求头支持
- 修复消息格式转换和 hydration 错误
- 添加路由文档和变更日志
EOF

# 使用文件内容作为 commit 信息
git commit -F /tmp/commit_msg.txt
```

## Commit 类型说明

- `chore`: 构建过程或辅助工具的变动（本次使用）
- `feat`: 新功能
- `fix`: 修复 bug
- `docs`: 文档变更
- `style`: 代码格式（不影响代码运行的变动）
- `refactor`: 重构（既不是新增功能，也不是修复 bug）
- `perf`: 性能优化
- `test`: 增加测试
- `ci`: CI 配置文件和脚本的变更

## 快速复制

```bash
git commit -m "chore: 更新 OpenAI 模型引用并添加新文档

- 将所有示例项目中的模型从 gpt-4o 更新为 gpt-4o-mini（129 个文件）
- 为所有 Next.js 项目添加模块解析配置
- 为多个 API 路由添加 Authorization 请求头支持
- 修复 UI messages 到 Model messages 的转换问题
- 修复 FastAPI 的 422 错误和 hydration 错误
- 添加 ROUTES.md 和 CHANGELOG_V1.md 文档

向后兼容：✅ 完全向后兼容"
```

