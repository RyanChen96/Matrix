export * from './packaging-troubleshoot';

export interface Skill {
  name: string;
  description: string;
  trigger: string[];
  execute: (query: string) => string;
}

export const skills: Skill[] = [
  {
    name: 'packaging',
    description: '处理打包问题，包括中文名称、Wix安装、Rust构建失败等',
    trigger: ['打包', 'build', 'msi', '安装包', 'tauri'],
    execute: (query: string) => {
      const { handlePackagingCommand } = require('./packaging-troubleshoot');
      return handlePackagingCommand(query);
    }
  }
];

export function findSkill(query: string): Skill | undefined {
  return skills.find(skill => 
    skill.trigger.some(trigger => query.toLowerCase().includes(trigger.toLowerCase()))
  );
}

export function executeSkill(query: string): string {
  const skill = findSkill(query);
  if (skill) {
    return skill.execute(query);
  }
  return '未找到相关技能';
}