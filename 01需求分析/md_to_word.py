
import subprocess
import sys

try:
    import markdown
    from htmldocx import HtmlToDocx
except ImportError:
    print("正在安装所需库...")
    subprocess.check_call([sys.executable, "-m", "pip", "install", "markdown", "htmldocx"])
    import markdown
    from htmldocx import HtmlToDocx

def md_to_docx(md_file, docx_file):
    with open(md_file, 'r', encoding='utf-8') as f:
        md_content = f.read()
    
    html_content = markdown.markdown(md_content, extensions=['tables', 'fenced_code'])
    
    converter = HtmlToDocx()
    doc = converter.parse_html_string(html_content)
    doc.save(docx_file)
    print(f"转换成功！Word文档已保存为: {docx_file}")

if __name__ == "__main__":
    md_to_docx("产品调研文档.md", "产品调研文档.docx")
