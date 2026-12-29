import type { Problem } from '../data/problems';

export type SqlValue = string | number | boolean | Uint8Array | null;

export interface ResultSet {
  columns: string[];
  rows: SqlValue[][];
}

export interface QueryResult {
  columns: string[];
  rows: SqlValue[][];
  /** Present when a query executes multiple SELECT statements (e.g., 2+ queries separated by ';') */
  resultSets?: ResultSet[];
  /** Present when a query performs DDL/DML without a SELECT (e.g., CREATE TABLE / CREATE VIEW / ALTER TABLE) */
  ddlSummary?: string;
  error?: string;
  timeMs?: number;
}

export interface TestCaseResult {
  name: string;
  passed: boolean;
  userResult: QueryResult;
  expectedResult: QueryResult;
  error?: string;
}

export interface EvaluationResult {
  success: boolean;
  testCases: TestCaseResult[];
}

export interface SqliteStatement {
  getColumnNames(): string[];
  step(): boolean;
  get(): SqlValue[];
  free(): void;
}

export interface SqliteDatabase {
  prepare(sql: string): SqliteStatement;
  run(sql: string): void;
  exec(sql: string): { columns: string[]; values: SqlValue[][] }[];
  close(): void;
  create_function?(name: string, fn: (...args: never[]) => unknown): void;
}

export interface SqlJsLib {
  Database: new () => SqliteDatabase;
}

interface SqlJsWindow extends Window {
  initSqlJs?: (config: { locateFile: (file: string) => string }) => Promise<SqlJsLib>;
}

let SQL: SqlJsLib | null = null;

/**
 * Loads and initializes sql.js from the CDN
 */
export async function getSqlLib(): Promise<SqlJsLib> {
  if (SQL) return SQL;
  if (typeof window === 'undefined') {
    throw new Error('Cannot initialize SQL engine on the server side.');
  }

  const win = window as unknown as SqlJsWindow;
  const maxWait = 15000;
  const start = Date.now();
  while (!win.initSqlJs) {
    if (Date.now() - start > maxWait) {
      throw new Error('Timeout waiting for sql.js CDN script to load. Please check your network connection.');
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }

  SQL = await win.initSqlJs({
    locateFile: (file: string) => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.12.0/${file}`,
  });
  return SQL;
}

/**
 * Create a new database instance and register custom SQLite functions (REGEXP)
 */
export function createDatabase(sqlLib: SqlJsLib): SqliteDatabase {
  const db = new sqlLib.Database();
  try {
    if (db.create_function) {
      db.create_function('regexp', (pattern: string, value: unknown) => {
        if (pattern === null || value === null) return 0;
        try {
          const re = new RegExp(pattern, 'i');
          return re.test(String(value)) ? 1 : 0;
        } catch {
          return 0;
        }
      });
    }
  } catch (e) {
    console.error('Failed to register REGEXP function:', e);
  }
  return db;
}

/**
 * Split a SQL script into individual non-empty executable statements,
 * respecting quoted string literals and -- / /* *\/ comments.
 */
export function splitSqlStatements(sql: string): string[] {
  const statements: string[] = [];
  let buf = '';
  let inSingle = false;
  let inDouble = false;
  let inLineComment = false;
  let inBlockComment = false;

  const isCommentOnly = (text: string): boolean => {
    const stripped = text
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/--[^\n]*/g, '')
      .trim();
    return stripped.length === 0;
  };

  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i];
    const nxt = i + 1 < sql.length ? sql[i + 1] : '';

    if (inLineComment) {
      buf += ch;
      if (ch === '\n') inLineComment = false;
      continue;
    }
    if (inBlockComment) {
      buf += ch;
      if (ch === '*' && nxt === '/') {
        buf += nxt;
        inBlockComment = false;
        i++;
      }
      continue;
    }
    if (inSingle) {
      buf += ch;
      if (ch === "'" && nxt === "'") {
        buf += nxt;
        i++;
      } else if (ch === "'") {
        inSingle = false;
      }
      continue;
    }
    if (inDouble) {
      buf += ch;
      if (ch === '"' && nxt === '"') {
        buf += nxt;
        i++;
      } else if (ch === '"') {
        inDouble = false;
      }
      continue;
    }

    if (ch === '-' && nxt === '-') {
      inLineComment = true;
      buf += '--';
      i++;
      continue;
    }
    if (ch === '/' && nxt === '*') {
      inBlockComment = true;
      buf += '/*';
      i++;
      continue;
    }
    if (ch === "'") {
      inSingle = true;
      buf += ch;
      continue;
    }
    if (ch === '"') {
      inDouble = true;
      buf += ch;
      continue;
    }
    if (ch === ';') {
      const trimmed = buf.trim();
      if (trimmed && !isCommentOnly(trimmed)) {
        statements.push(trimmed);
      }
      buf = '';
      continue;
    }

    buf += ch;
  }

  const tail = buf.trim();
  if (tail && !isCommentOnly(tail)) {
    statements.push(tail);
  }

  return statements;
}

/**
 * Inspect database objects (tables & views) for DDL display and grading
 */
interface TableColumnInfo {
  name: string;
  type: string;
  notnull: number;
  dflt_value: SqlValue;
  pk: number;
}

interface DbSnapshot {
  tables: Map<string, { actualName: string; columns: TableColumnInfo[]; rows: SqlValue[][] }>;
  views: Map<string, { actualName: string; result: ResultSet }>;
}

function takeDbSnapshot(db: SqliteDatabase): DbSnapshot {
  const tables = new Map<string, { actualName: string; columns: TableColumnInfo[]; rows: SqlValue[][] }>();
  const views = new Map<string, { actualName: string; result: ResultSet }>();

  const objects = db.exec(
    "SELECT type, name FROM sqlite_master WHERE type IN ('table', 'view') AND name NOT LIKE 'sqlite_%' ORDER BY name;"
  );
  if (!objects.length) return { tables, views };

  for (const row of objects[0].values) {
    const objType = String(row[0]);
    const objName = String(row[1]);
    const escapedName = objName.replace(/"/g, '""');

    if (objType === 'table') {
      const infoRes = db.exec(`PRAGMA table_info("${escapedName}");`);
      const columns: TableColumnInfo[] = infoRes.length
        ? infoRes[0].values.map((r) => ({
            name: String(r[1]),
            type: String(r[2] ?? '').toUpperCase(),
            notnull: Number(r[3] ?? 0),
            dflt_value: r[4] ?? null,
            pk: Number(r[5] ?? 0),
          }))
        : [];
      const dataRes = db.exec(`SELECT * FROM "${escapedName}";`);
      const rows = dataRes.length ? dataRes[0].values : [];
      tables.set(objName.toLowerCase(), { actualName: objName, columns, rows });
    } else if (objType === 'view') {
      try {
        const viewRes = db.exec(`SELECT * FROM "${escapedName}";`);
        const result: ResultSet = viewRes.length
          ? { columns: viewRes[0].columns, rows: viewRes[0].values }
          : { columns: [], rows: [] };
        views.set(objName.toLowerCase(), { actualName: objName, result });
      } catch {
        views.set(objName.toLowerCase(), { actualName: objName, result: { columns: [], rows: [] } });
      }
    }
  }

  return { tables, views };
}

/**
 * Convert a DB schema snapshot into a clean table ResultSet for UI display on DDL queries
 */
function snapshotToDisplayResult(snapshot: DbSnapshot, timeMs: number): QueryResult {
  const rows: SqlValue[][] = [];
  for (const [, tbl] of snapshot.tables) {
    const colSummary = tbl.columns
      .map((c) => `${c.name} ${c.type || 'ANY'}${c.pk ? ' PK' : ''}${c.notnull ? ' NOT NULL' : ''}`)
      .join(', ');
    rows.push(['TABLE', tbl.actualName, colSummary, tbl.rows.length]);
  }
  for (const [, vw] of snapshot.views) {
    const colSummary = vw.result.columns.join(', ');
    rows.push(['VIEW', vw.actualName, colSummary || '(empty view)', vw.result.rows.length]);
  }
  return {
    columns: ['Object', 'Name', 'Columns / Definition', 'Rows'],
    rows,
    ddlSummary: `Executed DDL successfully (${snapshot.tables.size} table(s), ${snapshot.views.size} view(s)).`,
    timeMs,
  };
}

/**
 * Execute one or more SQL statements on a database instance.
 * Supports multi-statement scripts (e.g. DML + SELECT, transactions, multiple SELECTs)
 * and DDL-only scripts (CREATE TABLE, ALTER TABLE, CREATE VIEW).
 */
export function executeQuery(db: SqliteDatabase, sql: string): QueryResult {
  const statements = splitSqlStatements(sql || '');
  if (statements.length === 0) {
    return {
      columns: [],
      rows: [],
      error: 'No executable SQL statement found. Please write a query before running.',
    };
  }

  const start = performance.now();
  const resultSets: ResultSet[] = [];

  try {
    for (const stmtSql of statements) {
      let stmt: SqliteStatement | null = null;
      try {
        stmt = db.prepare(stmtSql);
        const columns = stmt.getColumnNames();
        const rows: SqlValue[][] = [];
        while (stmt.step()) {
          rows.push(stmt.get());
        }
        // Only record result sets from statements that actually return columns (SELECT / WITH / PRAGMA / RETURNING)
        if (columns.length > 0) {
          resultSets.push({ columns, rows });
        }
      } finally {
        if (stmt) {
          try {
            stmt.free();
          } catch {}
        }
      }
    }

    const timeMs = Math.round((performance.now() - start) * 100) / 100;

    if (resultSets.length === 0) {
      // DDL / DML-only script succeeded with no SELECT output — return schema snapshot summary
      const snapshot = takeDbSnapshot(db);
      return snapshotToDisplayResult(snapshot, timeMs);
    }

    const lastSet = resultSets[resultSets.length - 1];
    return {
      columns: lastSet.columns,
      rows: lastSet.rows,
      resultSets,
      timeMs,
    };
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return {
      columns: [],
      rows: [],
      error: errorMsg,
    };
  }
}

/**
 * Lexicographical sort for table rows to check order-independent equality
 */
function sortRows(rows: SqlValue[][]): SqlValue[][] {
  return [...rows].sort((a, b) => {
    for (let i = 0; i < Math.min(a.length, b.length); i++) {
      const valA = a[i];
      const valB = b[i];
      if (valA === null && valB !== null) return -1;
      if (valA !== null && valB === null) return 1;
      if (valA === undefined && valB !== undefined) return -1;
      if (valA !== undefined && valB === undefined) return 1;

      if (typeof valA === 'number' && typeof valB === 'number') {
        if (valA < valB) return -1;
        if (valA > valB) return 1;
      } else {
        const strA = String(valA);
        const strB = String(valB);
        if (strA < strB) return -1;
        if (strA > strB) return 1;
      }
    }
    return a.length - b.length;
  });
}

/**
 * Returns true if a SQLite output column name is an auto-generated SQL expression
 * rather than a plain column identifier or explicit alias (e.g. `COUNT(*)`, `UPPER(name)`, `DATE('2024-07-04','+1 month')`).
 */
function isExpressionColumnName(colName: string): boolean {
  return /[()*/+\-\s'"]/.test(colName);
}

/**
 * Compare a single pair of ResultSets
 */
function compareSingleResultSet(
  user: ResultSet,
  expected: ResultSet,
  strictOrder: boolean,
  prefix: string = ''
): { passed: boolean; error?: string } {
  // 1. Column count
  if (user.columns.length !== expected.columns.length) {
    return {
      passed: false,
      error: `${prefix}Column count mismatch. Expected ${expected.columns.length} column(s), got ${user.columns.length}.`,
    };
  }

  // 2. Column names (case-insensitive for plain identifiers/aliases; flexible for unaliased SQL expressions)
  for (let i = 0; i < expected.columns.length; i++) {
    const expCol = expected.columns[i];
    const usrCol = user.columns[i];
    if (!isExpressionColumnName(expCol)) {
      if (usrCol.toLowerCase() !== expCol.toLowerCase()) {
        return {
          passed: false,
          error: `${prefix}Column name mismatch at position ${i + 1}. Expected "${expCol}", got "${usrCol}". (Tip: use AS ${expCol})`,
        };
      }
    }
  }

  // 3. Row count
  if (user.rows.length !== expected.rows.length) {
    return {
      passed: false,
      error: `${prefix}Row count mismatch. Expected ${expected.rows.length} row(s), got ${user.rows.length}.`,
    };
  }

  // 4. Compare row values
  const userRows = strictOrder ? user.rows : sortRows(user.rows);
  const expectedRows = strictOrder ? expected.rows : sortRows(expected.rows);

  for (let r = 0; r < expectedRows.length; r++) {
    const uRow = userRows[r];
    const eRow = expectedRows[r];
    for (let c = 0; c < eRow.length; c++) {
      const uVal = uRow[c];
      const eVal = eRow[c];

      if (uVal === null && eVal !== null) {
        return {
          passed: false,
          error: `${prefix}Data mismatch at row ${r + 1}, column "${expected.columns[c]}". Expected "${eVal}", got NULL.`,
        };
      }
      if (uVal !== null && eVal === null) {
        return {
          passed: false,
          error: `${prefix}Data mismatch at row ${r + 1}, column "${expected.columns[c]}". Expected NULL, got "${uVal}".`,
        };
      }
      if (uVal !== eVal) {
        if (typeof uVal === 'number' && typeof eVal === 'number') {
          if (Math.abs(uVal - eVal) > 1e-4) {
            return {
              passed: false,
              error: `${prefix}Data mismatch at row ${r + 1}, column "${expected.columns[c]}". Expected ${eVal}, got ${uVal}.${strictOrder ? ' (Check ORDER BY)' : ''}`,
            };
          }
        } else {
          // Also handle numeric string vs number equivalence (e.g. "23.0" vs 23)
          const uNum = Number(uVal);
          const eNum = Number(eVal);
          const bothNumeric =
            String(uVal).trim() !== '' &&
            String(eVal).trim() !== '' &&
            !Number.isNaN(uNum) &&
            !Number.isNaN(eNum) &&
            Math.abs(uNum - eNum) <= 1e-4 &&
            // Do not equate zero-padded strings like '04' with 4 unless both are numbers
            !(String(uVal).startsWith('0') && String(uVal).length > 1 && !String(uVal).startsWith('0.')) &&
            !(String(eVal).startsWith('0') && String(eVal).length > 1 && !String(eVal).startsWith('0.'));

          if (!bothNumeric && String(uVal).trim() !== String(eVal).trim()) {
            return {
              passed: false,
              error: `${prefix}Data mismatch at row ${r + 1}, column "${expected.columns[c]}". Expected "${eVal}", got "${uVal}".${strictOrder ? ' (Check ORDER BY)' : ''}`,
            };
          }
        }
      }
    }
  }

  return { passed: true };
}

/**
 * Compare two database snapshots for DDL-only problems (CREATE TABLE, ALTER TABLE, CREATE VIEW, table cloning)
 */
function compareDbSnapshots(
  userSnap: DbSnapshot,
  expectedSnap: DbSnapshot
): { passed: boolean; error?: string } {
  // 1. Verify all expected tables exist with matching columns & rows
  for (const [tblKey, expTbl] of expectedSnap.tables) {
    const usrTbl = userSnap.tables.get(tblKey);
    if (!usrTbl) {
      return {
        passed: false,
        error: `Expected table "${expTbl.actualName}" was not found in the database.`,
      };
    }

    if (usrTbl.columns.length !== expTbl.columns.length) {
      return {
        passed: false,
        error: `Table "${expTbl.actualName}" column count mismatch. Expected ${expTbl.columns.length} columns (${expTbl.columns.map((c) => c.name).join(', ')}), got ${usrTbl.columns.length} (${usrTbl.columns.map((c) => c.name).join(', ')}).`,
      };
    }

    // Compare column names (order-insensitive map so column order doesn't unfairly fail, except check exact names)
    const usrColMap = new Map(usrTbl.columns.map((c) => [c.name.toLowerCase(), c]));
    for (const expCol of expTbl.columns) {
      const usrCol = usrColMap.get(expCol.name.toLowerCase());
      if (!usrCol) {
        return {
          passed: false,
          error: `Table "${expTbl.actualName}" is missing expected column "${expCol.name}".`,
        };
      }
      if (expCol.pk > 0 && usrCol.pk === 0) {
        return {
          passed: false,
          error: `Column "${expCol.name}" in table "${expTbl.actualName}" should be a PRIMARY KEY.`,
        };
      }
      if (expCol.notnull > 0 && usrCol.notnull === 0 && expCol.pk === 0) {
        return {
          passed: false,
          error: `Column "${expCol.name}" in table "${expTbl.actualName}" should have a NOT NULL constraint.`,
        };
      }
    }

    // Compare table rows (critical for CREATE TABLE ... AS SELECT and DML without SELECT)
    if (expTbl.rows.length > 0 || usrTbl.rows.length > 0) {
      const rowCheck = compareSingleResultSet(
        { columns: usrTbl.columns.map((c) => c.name), rows: usrTbl.rows },
        { columns: expTbl.columns.map((c) => c.name), rows: expTbl.rows },
        false,
        `[Table "${expTbl.actualName}"] `
      );
      if (!rowCheck.passed) return rowCheck;
    }
  }

  // 2. Verify all expected views exist and produce matching results
  for (const [viewKey, expView] of expectedSnap.views) {
    const usrView = userSnap.views.get(viewKey);
    if (!usrView) {
      return {
        passed: false,
        error: `Expected view "${expView.actualName}" was not created.`,
      };
    }
    const viewCheck = compareSingleResultSet(
      usrView.result,
      expView.result,
      false,
      `[View "${expView.actualName}"] `
    );
    if (!viewCheck.passed) return viewCheck;
  }

  return { passed: true };
}

/**
 * Compare user result vs expected result (handles single SELECT, multi-SELECT, and DDL-only queries)
 */
export function compareResults(
  user: QueryResult,
  expected: QueryResult,
  strictOrder: boolean = false
): { passed: boolean; error?: string } {
  if (user.error) {
    return { passed: false, error: `SQL Execution Error: ${user.error}` };
  }
  if (expected.error) {
    return { passed: false, error: `Expected Query Error: ${expected.error}` };
  }

  const userSets = user.resultSets && user.resultSets.length > 0
    ? user.resultSets
    : user.columns.length > 0 && !user.ddlSummary
    ? [{ columns: user.columns, rows: user.rows }]
    : [];

  const expectedSets = expected.resultSets && expected.resultSets.length > 0
    ? expected.resultSets
    : expected.columns.length > 0 && !expected.ddlSummary
    ? [{ columns: expected.columns, rows: expected.rows }]
    : [];

  if (userSets.length !== expectedSets.length) {
    return {
      passed: false,
      error: `Expected ${expectedSets.length} SELECT result set(s), but your query produced ${userSets.length}.`,
    };
  }

  for (let i = 0; i < expectedSets.length; i++) {
    const prefix = expectedSets.length > 1 ? `[Query ${i + 1} of ${expectedSets.length}] ` : '';
    const check = compareSingleResultSet(userSets[i], expectedSets[i], strictOrder, prefix);
    if (!check.passed) return check;
  }

  return { passed: true };
}

/**
 * Runs user query against all test cases of a problem
 */
export async function evaluateSubmission(
  problem: Problem,
  userSql: string
): Promise<EvaluationResult> {
  const sqlLib = await getSqlLib();
  if (!sqlLib) {
    throw new Error('SQL library not initialized.');
  }

  const testCases =
    problem.testCases && problem.testCases.length > 0
      ? problem.testCases
      : [{ name: 'Default Test', seedSql: problem.seedSql || '' }];

  const results: TestCaseResult[] = [];
  let allPassed = true;

  for (const tc of testCases) {
    let userDb: SqliteDatabase | null = null;
    let expectedDb: SqliteDatabase | null = null;
    try {
      userDb = createDatabase(sqlLib);
      expectedDb = createDatabase(sqlLib);

      const seedSql = tc.seedSql || problem.seedSql || '';
      if (seedSql.trim()) {
        userDb.run(seedSql);
        expectedDb.run(seedSql);
      }

      const userResult = executeQuery(userDb, userSql);
      const expectedResult = executeQuery(expectedDb, problem.expectedQuery || '');

      let comparison: { passed: boolean; error?: string };

      if (userResult.error) {
        comparison = { passed: false, error: `SQL Execution Error: ${userResult.error}` };
      } else if (expectedResult.error) {
        comparison = { passed: false, error: `Expected Query Error: ${expectedResult.error}` };
      } else if (expectedResult.ddlSummary) {
        // DDL-only problem: compare full resulting database state (tables, columns, PK/NOT NULL, views, rows)
        const userSnap = takeDbSnapshot(userDb);
        const expectedSnap = takeDbSnapshot(expectedDb);
        comparison = compareDbSnapshots(userSnap, expectedSnap);
      } else {
        comparison = compareResults(userResult, expectedResult, Boolean(problem.ordered));
      }

      results.push({
        name: tc.name,
        passed: comparison.passed,
        userResult,
        expectedResult,
        error: comparison.error,
      });

      if (!comparison.passed) {
        allPassed = false;
      }
    } catch (e) {
      allPassed = false;
      const errorMsg = e instanceof Error ? e.message : String(e);
      results.push({
        name: tc.name,
        passed: false,
        userResult: { columns: [], rows: [], error: errorMsg },
        expectedResult: { columns: [], rows: [] },
        error: `System error running test case: ${errorMsg}`,
      });
    } finally {
      if (userDb) userDb.close();
      if (expectedDb) expectedDb.close();
    }
  }

  return {
    success: allPassed,
    testCases: results,
  };
}

/**
 * Computes the live expected output preview for a problem using its seedSql + expectedQuery.
 * Guarantees the Example / Expected Output shown to learners is 100% accurate.
 */
export async function fetchExpectedPreview(problem: Problem): Promise<QueryResult | null> {
  if (problem.type !== 'coding' || !problem.expectedQuery) return null;
  const sqlLib = await getSqlLib();
  if (!sqlLib) return null;

  const db = createDatabase(sqlLib);
  try {
    if (problem.seedSql && problem.seedSql.trim()) {
      db.run(problem.seedSql);
    }
    return executeQuery(db, problem.expectedQuery);
  } catch (e) {
    console.error('Error computing expected preview:', e);
    return null;
  } finally {
    db.close();
  }
}

/**
 * Fetches input tables and seed rows for rendering problem details
 */
export async function fetchSeedTables(problem: Problem): Promise<{ [tableName: string]: QueryResult }> {
  const sqlLib = await getSqlLib();
  if (!sqlLib) return {};

  const db = createDatabase(sqlLib);
  try {
    if (problem.seedSql && problem.seedSql.trim()) {
      db.run(problem.seedSql);
    }

    const tablesResult = executeQuery(
      db,
      "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';"
    );
    const tableNames = tablesResult.rows.map((row) => row[0]);

    const result: { [tableName: string]: QueryResult } = {};
    for (const name of tableNames) {
      if (typeof name === 'string') {
        const escaped = name.replace(/"/g, '""');
        result[name] = executeQuery(db, `SELECT * FROM "${escaped}"`);
      }
    }
    return result;
  } catch (e) {
    console.error('Error fetching seed tables', e);
    return {};
  } finally {
    db.close();
  }
}
