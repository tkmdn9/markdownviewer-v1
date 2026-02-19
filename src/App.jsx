import { useState, useCallback, useRef } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import './App.css'

const SAMPLE_MARKDOWN = `# Kiro Markdown Viewer へようこそ

このツールは **Kiroで作成したMarkdownファイル** をモダンな画面で表示するためのビューアです。

## 機能

- 📂 ローカルファイルのドラッグ&ドロップ対応
- 🎨 シンタックスハイライト付きコードブロック
- ✅ GitHub Flavored Markdown (GFM) サポート
- 📋 テーブル表示
- 🔗 リンク・チェックリスト対応

## コードブロックの例

\`\`\`javascript
// Kiroで生成したJavaScriptコード
function greet(name) {
  return \`こんにちは、\${name}さん！\`;
}

console.log(greet('Kiro'));
\`\`\`

\`\`\`python
# Pythonの例
def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)

print([fibonacci(i) for i in range(10)])
\`\`\`

## テーブル

| 機能 | 対応状況 | 備考 |
|------|----------|------|
| Markdown読み込み | ✅ | ローカルファイル対応 |
| シンタックスハイライト | ✅ | 多言語対応 |
| GFMサポート | ✅ | テーブル・チェックリスト |
| ダークテーマ | ✅ | デフォルト |

## チェックリスト

- [x] Markdownパーサーの実装
- [x] シンタックスハイライト
- [x] ファイルドロップ対応
- [ ] 印刷機能
- [ ] エクスポート機能

## 引用

> Kiroは開発者の生産性を向上させるAI搭載ツールです。
> Markdownを使ってドキュメントや仕様書を効率よく作成できます。

---

左の **「ファイルを開く」** ボタンまたはドラッグ&ドロップで、あなたのMarkdownファイルを読み込んでください。
`

function App() {
  const [markdown, setMarkdown] = useState(SAMPLE_MARKDOWN)
  const [fileName, setFileName] = useState('サンプル')
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef(null)

  const loadFile = useCallback((file) => {
    if (!file) return
    if (!file.name.match(/\.(md|markdown|txt)$/i)) {
      alert('Markdownファイル (.md, .markdown, .txt) を選択してください')
      return
    }
    const reader = new FileReader()
    reader.onload = (e) => {
      setMarkdown(e.target.result)
      setFileName(file.name)
    }
    reader.readAsText(file, 'UTF-8')
  }, [])

  const handleFileChange = (e) => {
    loadFile(e.target.files[0])
  }

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    loadFile(file)
  }, [loadFile])

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  return (
    <div className="app" onDrop={handleDrop} onDragOver={handleDragOver} onDragLeave={handleDragLeave}>
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="logo">
            <span className="logo-icon">📄</span>
            <span className="logo-text">Markdown Viewer</span>
          </div>
          <p className="logo-sub">Powered by Kiro</p>
        </div>

        <div className="sidebar-section">
          <button className="btn-primary" onClick={() => fileInputRef.current?.click()}>
            <span>📂</span> ファイルを開く
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".md,.markdown,.txt"
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />
        </div>

        <div className="sidebar-section">
          <div className="file-info">
            <span className="file-info-label">現在のファイル</span>
            <span className="file-info-name">{fileName}</span>
          </div>
        </div>

        <div className="sidebar-section">
          <h3 className="section-title">使い方</h3>
          <ul className="hint-list">
            <li>📂 ボタンからファイルを選択</li>
            <li>🖱️ ファイルをドラッグ&ドロップ</li>
            <li>✅ .md / .markdown 形式に対応</li>
          </ul>
        </div>

        <div className="sidebar-footer">
          <span>Kiro Markdown Viewer v1</span>
        </div>
      </aside>

      {/* Main content */}
      <main className={`main-content ${isDragging ? 'drag-active' : ''}`}>
        {isDragging && (
          <div className="drop-overlay">
            <div className="drop-message">
              <span>📄</span>
              <p>ここにドロップしてファイルを開く</p>
            </div>
          </div>
        )}

        <div className="content-header">
          <h1 className="content-title">{fileName}</h1>
        </div>

        <article className="markdown-body">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              code({ inline, className, children, ...props }) {
                const match = /language-(\w+)/.exec(className || '')
                return !inline && match ? (
                  <SyntaxHighlighter
                    style={oneDark}
                    language={match[1]}
                    PreTag="div"
                    customStyle={{ borderRadius: '8px', margin: '1em 0', fontSize: '0.9em' }}
                    {...props}
                  >
                    {String(children).replace(/\n$/, '')}
                  </SyntaxHighlighter>
                ) : (
                  <code className={className} {...props}>
                    {children}
                  </code>
                )
              }
            }}
          >
            {markdown}
          </ReactMarkdown>
        </article>
      </main>
    </div>
  )
}

export default App
