const fs = require('fs');
const path = require('path');

// 修复TypeScript错误的脚本
function fixTypeScriptErrors() {
  console.log('🔧 开始修复TypeScript错误...');

  // 修复auth.controller.ts中的错误处理
  const authControllerPath = 'src/auth/auth.controller.ts';
  if (fs.existsSync(authControllerPath)) {
    let content = fs.readFileSync(authControllerPath, 'utf8');
    
    // 修复所有error.message的错误
    content = content.replace(/error\.message/g, 'error instanceof Error ? error.message : "Unknown error"');
    
    fs.writeFileSync(authControllerPath, content);
    console.log('✅ 修复了 auth.controller.ts');
  }

  // 修复emby-accounts.controller.ts中的DTO
  const embyControllerPath = 'src/emby-accounts/emby-accounts.controller.ts';
  if (fs.existsSync(embyControllerPath)) {
    let content = fs.readFileSync(embyControllerPath, 'utf8');
    
    // 修复DTO属性
    content = content.replace(/username: string;/g, '@ApiProperty()\n  username!: string;');
    content = content.replace(/email: string;/g, '@ApiProperty()\n  email!: string;');
    content = content.replace(/password: string;/g, '@ApiProperty()\n  password!: string;');
    content = content.replace(/plan_id: number;/g, '@ApiProperty()\n  plan_id!: number;');
    content = content.replace(/device_limit: number;/g, '@ApiProperty()\n  device_limit!: number;');
    content = content.replace(/expires_at: string;/g, '@ApiProperty()\n  expires_at!: string;');
    content = content.replace(/reason: string;/g, '@ApiProperty()\n  reason!: string;');
    content = content.replace(/months: number;/g, '@ApiProperty()\n  months!: number;');
    
    // 修复错误处理
    content = content.replace(/error\.message/g, 'error instanceof Error ? error.message : "Unknown error"');
    
    fs.writeFileSync(embyControllerPath, content);
    console.log('✅ 修复了 emby-accounts.controller.ts');
  }

  console.log('🎉 TypeScript错误修复完成！');
}

// 运行修复
fixTypeScriptErrors();
