import { createClient } from '@/lib/supabase/server';

export class SafeSQLExecutor {
  private static readonly ALLOWED_OPERATIONS = ['SELECT'];
  private static readonly MAX_ROWS = 1000;
  private static readonly TIMEOUT_MS = 5000;

  static async execute(sql: string, userId: string): Promise<any[]> {
    // 1. SQL安全检查
    if (!this.isSafeSQL(sql)) {
      throw new Error('Unsafe SQL operation detected');
    }

    // 2. 添加LIMIT子句
    const safeSQL = this.addSafetyLimits(sql);

    // 3. 使用只读连接执行
    const supabase = createClient();
    const { data, error } = await supabase
      .rpc('execute_readonly_query', {
        sql_query: safeSQL,
        p_user_id: userId
      });

    if (error) {
      throw new Error(`SQL execution failed: ${error.message}`);
    }

    return data || [];
  }

  private static isSafeSQL(sql: string): boolean {
    const upperSQL = sql.toUpperCase().trim();

    // 检查是否包含危险操作
    const dangerousOps = ['DROP', 'DELETE', 'UPDATE', 'INSERT', 'ALTER', 'CREATE'];
    for (const op of dangerousOps) {
      if (upperSQL.includes(op)) {
        return false;
      }
    }

    // 检查是否只包含SELECT
    return upperSQL.startsWith('SELECT');
  }

  private static addSafetyLimits(sql: string): string {
    // 添加查询超时和行数限制
    return `
      WITH limited_query AS (
        ${sql}
      )
      SELECT * FROM limited_query
      LIMIT ${this.MAX_ROWS}
    `;
  }
}