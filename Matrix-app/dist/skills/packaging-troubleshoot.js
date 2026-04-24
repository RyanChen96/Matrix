"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.packagingTroubleshoot = exports.PackagingTroubleshoot = void 0;
exports.handlePackagingCommand = handlePackagingCommand;
var fs = __importStar(require("fs"));
var path = __importStar(require("path"));
var PackagingTroubleshoot = /** @class */ (function () {
    function PackagingTroubleshoot() {
        this.agentsMdPath = path.join(__dirname, '../../../AGENTS.MD');
        this.knowledgeBase = '';
        this.loadKnowledgeBase();
    }
    PackagingTroubleshoot.prototype.loadKnowledgeBase = function () {
        try {
            if (fs.existsSync(this.agentsMdPath)) {
                this.knowledgeBase = fs.readFileSync(this.agentsMdPath, 'utf-8');
                console.log('[PACKAGING] 已加载打包知识库');
            }
            else {
                console.log('[PACKAGING] 未找到 AGENTS.MD，使用内置知识库');
                this.knowledgeBase = this.getDefaultKnowledge();
            }
        }
        catch (error) {
            console.error('[PACKAGING] 加载知识库失败:', error);
            this.knowledgeBase = this.getDefaultKnowledge();
        }
    };
    PackagingTroubleshoot.prototype.getDefaultKnowledge = function () {
        return "# \u6253\u5305\u95EE\u9898\u77E5\u8BC6\u5E93\n\n## 1. \u9879\u76EE\u540D\u79F0\u5305\u542B\u4E2D\u6587\n- \u4FEE\u6539 tauri.conf.json \u4E2D\u7684 productName \u4E3A\u82F1\u6587\n- \u4FEE\u6539 Cargo.toml \u4E2D\u7684 name \u4E3A\u82F1\u6587\n\n## 2. Wix \u4E0B\u8F7D\u5931\u8D25\n- \u624B\u52A8\u4E0B\u8F7D wix314-binaries.zip\n- \u89E3\u538B\u5230 ~/.tauri/wix/wix314-binaries\n\n## 3. Rust \u6784\u5EFA\u5931\u8D25\n- \u5C1D\u8BD5\u91CD\u542F\u7535\u8111\n- \u68C0\u67E5\u9632\u75C5\u6BD2\u8F6F\u4EF6\n- \u964D\u7EA7 Rust \u7248\u672C";
    };
    PackagingTroubleshoot.prototype.checkBeforeBuild = function () {
        var _a;
        var checks = [];
        var issues = [];
        checks.push('🔍 检查项目名称...');
        var tauriConfigPath = path.join(__dirname, '../../src-tauri/tauri.conf.json');
        if (fs.existsSync(tauriConfigPath)) {
            var config = JSON.parse(fs.readFileSync(tauriConfigPath, 'utf-8'));
            var productName = ((_a = config.package) === null || _a === void 0 ? void 0 : _a.productName) || '';
            if (/[\u4e00-\u9fa5]/.test(productName)) {
                issues.push('❌ 项目名称包含中文，请修改为英文');
            }
            else {
                checks.push('✅ 项目名称为英文');
            }
        }
        checks.push('🔍 检查项目路径...');
        var projectPath = path.join(__dirname, '../../');
        if (/[\u4e00-\u9fa5]/.test(projectPath)) {
            issues.push('❌ 项目路径包含中文，请移动到英文路径');
        }
        else {
            checks.push('✅ 项目路径为英文');
        }
        checks.push('🔍 检查 Wix 工具集...');
        var wixPath = path.join(process.env.USERPROFILE || '', '.tauri/wix/wix314-binaries/candle.exe');
        if (fs.existsSync(wixPath)) {
            checks.push('✅ Wix 工具集已安装');
        }
        else {
            issues.push('⚠️ Wix 工具集未安装，构建时将自动下载');
        }
        if (issues.length > 0) {
            checks.push('\n⚠️ 发现以下问题需要修复:');
            checks.push.apply(checks, issues);
            checks.push('\n📖 详细解决方案请查看 AGENTS.MD');
        }
        else {
            checks.push('\n✅ 所有检查通过，可以进行打包');
        }
        return checks;
    };
    PackagingTroubleshoot.prototype.searchSolution = function (errorMessage) {
        var keywords = {
            '中文': '项目名称或路径包含中文',
            'chinese': '项目名称或路径包含中文',
            'wix': 'Wix 工具集问题',
            'download': '下载问题',
            'resource': '资源文件问题',
            'Result::unwrap': 'Rust 构建脚本失败',
            'exit code: 101': 'Rust 构建脚本失败',
            'Os { code: 0': 'Windows 子进程问题',
        };
        var solution = '未找到匹配的解决方案';
        for (var _i = 0, _a = Object.entries(keywords); _i < _a.length; _i++) {
            var _b = _a[_i], keyword = _b[0], issue = _b[1];
            if (errorMessage.toLowerCase().includes(keyword.toLowerCase())) {
                solution = "\n\uD83D\uDD0D \u68C0\u6D4B\u5230\u95EE\u9898: ".concat(issue, "\n\n");
                var relevantSection = this.findRelevantSection(issue);
                if (relevantSection) {
                    solution += relevantSection;
                }
                else {
                    solution += '请查看 AGENTS.MD 获取详细解决方案';
                }
                break;
            }
        }
        return solution;
    };
    PackagingTroubleshoot.prototype.findRelevantSection = function (issue) {
        var lines = this.knowledgeBase.split('\n');
        var inSection = false;
        var sectionLines = [];
        for (var _i = 0, lines_1 = lines; _i < lines_1.length; _i++) {
            var line = lines_1[_i];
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
    };
    PackagingTroubleshoot.prototype.showHelp = function () {
        return "\n\uD83D\uDCE6 Matrix \u6253\u5305\u52A9\u624B\n\n\u547D\u4EE4:\n  check      - \u6253\u5305\u524D\u68C0\u67E5\n  search     - \u641C\u7D22\u89E3\u51B3\u65B9\u6848\n  help       - \u663E\u793A\u5E2E\u52A9\n\n\u793A\u4F8B:\n  packaging check    # \u68C0\u67E5\u6253\u5305\u73AF\u5883\n  packaging search \"\u4E2D\u6587\"    # \u641C\u7D22\u76F8\u5173\u89E3\u51B3\u65B9\u6848\n    ".trim();
    };
    return PackagingTroubleshoot;
}());
exports.PackagingTroubleshoot = PackagingTroubleshoot;
exports.packagingTroubleshoot = new PackagingTroubleshoot();
function handlePackagingCommand(command) {
    var parts = command.trim().split(' ');
    var action = parts[0].toLowerCase();
    switch (action) {
        case 'check':
            return exports.packagingTroubleshoot.checkBeforeBuild().join('\n');
        case 'search':
            var query = parts.slice(1).join(' ');
            return exports.packagingTroubleshoot.searchSolution(query);
        case 'help':
            return exports.packagingTroubleshoot.showHelp();
        default:
            return "\u672A\u77E5\u547D\u4EE4: ".concat(command, "\n\u4F7F\u7528 \"packaging help\" \u67E5\u770B\u5E2E\u52A9");
    }
}
