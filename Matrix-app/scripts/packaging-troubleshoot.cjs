const fs = require('fs');
const path = require('path');

class KnowledgeManager {
  constructor() {
    this.agentsMdPath = path.join(__dirname, '../../AGENTS.MD');
    this.skillMap = {};
    this.currentKnowledge = '';
    this.loadSkillMap();
  }

  loadSkillMap() {
    try {
      if (fs.existsSync(this.agentsMdPath)) {
        const content = fs.readFileSync(this.agentsMdPath, 'utf-8');
        this.parseSkillMap(content);
        console.log('[KNOWLEDGE] 已加载技能映射');
      } else {
        console.log('[KNOWLEDGE] 未找到 AGENTS.MD');
        this.skillMap = this.getDefaultSkillMap();
      }
    } catch (error) {
      console.error('[KNOWLEDGE] 加载技能映射失败:', error);
      this.skillMap = this.getDefaultSkillMap();
    }
  }

  parseSkillMap(content) {
    const lines = content.split('\n');
    let currentSection = null;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      if (line.startsWith('### ')) {
        currentSection = line.replace('### ', '');
      } else if (currentSection && line.startsWith('- **触发词**: ')) {
        const triggers = line.replace('- **触发词**: ', '').split(', ');
        const fileLine = lines[i + 1];
        if (fileLine && fileLine.includes('知识文件')) {
          const filePath = fileLine.match(/`([^`]+)`/)?.[1];
          if (filePath) {
            this.skillMap[currentSection] = {
              triggers,
              filePath: path.join(__dirname, '../../', filePath)
            };
          }
        }
      }
    }
  }

  getDefaultSkillMap() {
    return {
      '打包相关': {
        triggers: ['打包', 'build', 'msi', '安装包', 'tauri'],
        filePath: path.join(__dirname, '../../docs/PACKAGING-ISSUES.MD')
      }
    };
  }

  findSkill(query) {
    for (const [name, skill] of Object.entries(this.skillMap)) {
      if (skill.triggers.some(trigger => query.toLowerCase().includes(trigger.toLowerCase()))) {
        return skill;
      }
    }
    return null;
  }

  loadKnowledge(skill) {
    try {
      if (fs.existsSync(skill.filePath)) {
        this.currentKnowledge = fs.readFileSync(skill.filePath, 'utf-8');
        console.log(`[KNOWLEDGE] 已加载知识文件: ${skill.filePath}`);
        return true;
      } else {
        console.log(`[KNOWLEDGE] 未找到知识文件: ${skill.filePath}`);
        return false;
      }
    } catch (error) {
      console.error('[KNOWLEDGE] 加载知识文件失败:', error);
      return false;
    }
  }

  searchSolution(query) {
    const keywords = {
      '中文': '项目名称或路径包含中文',
      'chinese': '项目名称或路径包含中文',
      'wix': 'Wix 工具集问题',
      'download': '下载问题',
      'resource': '资源文件问题',
      'Result::unwrap': 'Rust 构建脚本失败',
      'exit code: 101': 'Rust 构建脚本失败',
      'Os { code: 0': 'Windows 子进程问题',
      '打包失败': '打包失败',
      'build failed': '构建失败',
    };

    let matchedIssue = null;
    for (const [keyword, issue] of Object.entries(keywords)) {
      if (query.toLowerCase().includes(keyword.toLowerCase())) {
        matchedIssue = issue;
        break;
      }
    }

    if (!matchedIssue) {
      return '未找到匹配的问题';
    }

    let skill = this.findSkill(query);
    if (!skill) {
      skill = this.skillMap['打包相关'] || null;
    }

    if (!skill) {
      return '未找到相关技能';
    }

    if (!this.loadKnowledge(skill)) {
      return '无法加载知识文件';
    }

    const section = this.findSection(matchedIssue);
    if (section) {
      return `\n🔍 检测到问题: ${matchedIssue}\n\n${section}`;
    }
    return `\n🔍 检测到问题: ${matchedIssue}\n\n请查看知识文件获取详细解决方案`;
  }

  findSection(issue) {
    const lines = this.currentKnowledge.split('\n');
    let inSection = false;
    const sectionLines = [];
    let foundIssue = false;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      if (line.startsWith('##') && inSection && !foundIssue) {
        break;
      }
      
      if (line.startsWith('##') && foundIssue) {
        break;
      }

      if (inSection) {
        sectionLines.push(line);
      }

      if (line.includes(issue) || line.includes('###')) {
        inSection = true;
        sectionLines.push(line);
        if (line.includes(issue)) {
          foundIssue = true;
        }
      }
    }

    return sectionLines.length > 0 ? sectionLines.join('\n') : null;
  }

  checkBeforeBuild() {
    const checks = [];
    const issues = [];

    checks.push('🔍 检查项目名称...');
    const tauriConfigPath = path.join(__dirname, '../src-tauri/tauri.conf.json');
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
    const projectPath = path.join(__dirname, '../');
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
      checks.push('\n📖 详细解决方案请查看 AGENTS.MD -> docs/PACKAGING-ISSUES.MD');
    } else {
      checks.push('\n✅ 所有检查通过，可以进行打包');
    }

    return checks;
  }

  showHelp() {
    return `
📦 Matrix 知识助手

命令:
  check      - 打包前检查
  search     - 搜索解决方案
  help       - 显示帮助

示例:
  node packaging-troubleshoot.cjs check
  node packaging-troubleshoot.cjs search "中文"
  node packaging-troubleshoot.cjs search "打包失败"`;
  }
}

const knowledgeManager = new KnowledgeManager();

function handleCommand(command) {
  const parts = command.trim().split(' ');
  const action = parts[0].toLowerCase();

  switch (action) {
    case 'check':
      return knowledgeManager.checkBeforeBuild().join('\n');
    case 'search':
      const query = parts.slice(1).join(' ');
      return knowledgeManager.searchSolution(query);
    case 'help':
      return knowledgeManager.showHelp();
    default:
      return `未知命令: ${command}\n使用 "node packaging-troubleshoot.cjs help" 查看帮助`;
  }
}

if (require.main === module) {
  const command = process.argv.slice(2).join(' ') || 'help';
  console.log(handleCommand(command));
}

module.exports = {
  KnowledgeManager,
  knowledgeManager,
  handleCommand
};