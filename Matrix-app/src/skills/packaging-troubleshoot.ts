import * as fs from 'fs';
import * as path from 'path';

export class PackagingTroubleshoot {
  private agentsMdPath: string;
  private knowledgeBase: string;

  constructor() {
    this.agentsMdPath = path.join(__dirname, '../../../AGENTS.MD');
    this.knowledgeBase = '';
    this.loadKnowledgeBase();
  }

  private loadKnowledgeBase(): void {
    try {
      if (fs.existsSync(this.agentsMdPath)) {
        this.knowledgeBase = fs.readFileSync(this.agentsMdPath, 'utf-8');
        console.log('[PACKAGING] 已加载打包知识库');
      } else {
        console.log('[PACKAGING] 未找到 AGENTS.MD，使用内置知识库');
        this.knowledgeBase = this.getDefaultKnowledge();
      }
    } catch (error) {
      console.error('[PACKAGING] 加载知识库失败:', error);
      this.knowledgeBase = this.getDefaultKnowledge();
    }
  }

  private getDefaultKnowledge(): string {
    return `# 打包问题知识库

## 1. 项目名称包含中文
- 修改 tauri.conf.json 中的 productName 为英文
- 修改 Cargo.toml 中的 name 为英文

## 2. Wix 下载失败
- 手动下载 wix314-binaries.zip
- 解压到 ~/.tauri/wix/wix314-binaries

## 3. Rust 构建失败
- 尝试重启电脑
- 检查防病毒软件
- 降级 Rust 版本`;
  }

  checkBeforeBuild(): string[] {
    const checks: string[] = [];
    const issues: string[] = [];

    checks.push('🔍 检查项目名称...');
    const tauriConfigPath = path.join(__dirname, '../../src-tauri/tauri.conf.json');
    if (fs.existsSync(tauriConfigPath)) {
      const config = JSON.parse(fs.readFileSync(tauriConfigPath, 'utf-8'));
      const productName = config.package?.productName || '';
      if (/[\u4e00-\u9fa5]/.test(productName)) {
        issues.push('❌ 项目名称包含中文，请修改为英文');
      } else {
        checks.push('✅ 项目名称为英文');
      }
    }

    checks.push('🔍 检查项目路径...');
    const projectPath = path.join(__dirname, '../../');
    if (/[\u4e00-\u9fa5]/.test(projectPath)) {
      issues.push('❌ 项目路径包含中文，请移动到英文路径');
    } else {
      checks.push('✅ 项目路径为英文');
    }

    checks.push('🔍 检查 Wix 工具集...');
    const wixPath = path.join(process.env.USERPROFILE || '', '.tauri/wix/wix314-binaries/candle.exe');
    if (fs.existsSync(wixPath)) {
      checks.push('✅ Wix 工具集已安装');
    } else {
      issues.push('⚠️ Wix 工具集未安装，构建时将自动下载');
    }

    if (issues.length > 0) {
      checks.push('\n⚠️ 发现以下问题需要修复:');
      checks.push(...issues);
      checks.push('\n📖 详细解决方案请查看 AGENTS.MD');
    } else {
      checks.push('\n✅ 所有检查通过，可以进行打包');
    }

    return checks;
  }

  searchSolution(errorMessage: string): string {
    const keywords: Record<string, string> = {
      '中文': '项目名称或路径包含中文',
      'chinese': '项目名称或路径包含中文',
      'wix': 'Wix 工具集问题',
      'download': '下载问题',
      'resource': '资源文件问题',
      'Result::unwrap': 'Rust 构建脚本失败',
      'exit code: 101': 'Rust 构建脚本失败',
      'Os { code: 0': 'Windows 子进程问题',
    };

    let solution = '未找到匹配的解决方案';

    for (const [keyword, issue] of Object.entries(keywords)) {
      if (errorMessage.toLowerCase().includes(keyword.toLowerCase())) {
        solution = `\n🔍 检测到问题: ${issue}\n\n`;
        
        const relevantSection = this.findRelevantSection(issue);
        if (relevantSection) {
          solution += relevantSection;
        } else {
          solution += '请查看 AGENTS.MD 获取详细解决方案';
        }
        break;
      }
    }

    return solution;
  }

  private findRelevantSection(issue: string): string | null {
    const lines = this.knowledgeBase.split('\n');
    let inSection = false;
    const sectionLines: string[] = [];

    for (const line of lines) {
      if (line.includes('##') && inSection) {
        break;
      }
      if (inSection) {
        sectionLines.push(line);
      }
      if (line.includes(issue)) {
        inSection = true;
        sectionLines.push(line);
      }
    }

    return sectionLines.length > 0 ? sectionLines.join('\n') : null;
  }

  showHelp(): string {
    return `
📦 Matrix 打包助手

命令:
  check      - 打包前检查
  search     - 搜索解决方案
  help       - 显示帮助

示例:
  packaging check    # 检查打包环境
  packaging search "中文"    # 搜索相关解决方案
    `.trim();
  }
}

export const packagingTroubleshoot = new PackagingTroubleshoot();

export function handlePackagingCommand(command: string): string {
  const parts = command.trim().split(' ');
  const action = parts[0].toLowerCase();

  switch (action) {
    case 'check':
      return packagingTroubleshoot.checkBeforeBuild().join('\n');
    case 'search':
      const query = parts.slice(1).join(' ');
      return packagingTroubleshoot.searchSolution(query);
    case 'help':
      return packagingTroubleshoot.showHelp();
    default:
      return `未知命令: ${command}\n使用 "packaging help" 查看帮助`;
  }
}