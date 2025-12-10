#!/usr/bin/env node
/**
 * Cline CLI Script: Batch Fix
 * 
 * Processes multiple issues from CodeRabbit/Kestra and applies fixes sequentially.
 * Designed to be called by Kestra workflows.
 * 
 * Usage:
 *   node batch-fix.js --issues '<json array>' [--dry-run] [--parallel <n>]
 *   echo '<json array>' | node batch-fix.js --stdin
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Priority order for fixing issues
const SEVERITY_ORDER = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

// Issue types that are safe for auto-fix
const SAFE_AUTO_FIX_TYPES = [
  'sql_injection',
  'xss',
  'hardcoded_secret',
  'missing_error_handling',
  'unused_variable',
  'type_mismatch',
  'null_check',
  'insecure_random',
];

async function batchFix(issues, options = {}) {
  const { dryRun = false, stopOnError = false } = options;
  
  console.log('🔄 Self-Healing Code Agent - Batch Fix');
  console.log('=====================================\n');
  console.log(`📋 Processing ${issues.length} issues`);
  console.log(`🏃 Mode: ${dryRun ? 'DRY RUN' : 'LIVE'}\n`);

  // Sort issues by severity
  const sortedIssues = [...issues].sort((a, b) => {
    return (SEVERITY_ORDER[a.severity] || 99) - (SEVERITY_ORDER[b.severity] || 99);
  });

  const results = {
    total: issues.length,
    fixed: 0,
    failed: 0,
    skipped: 0,
    details: [],
  };

  for (let i = 0; i < sortedIssues.length; i++) {
    const issue = sortedIssues[i];
    console.log(`\n[${i + 1}/${sortedIssues.length}] Processing issue: ${issue.id || `issue-${i}`}`);
    console.log(`  Type: ${issue.type}`);
    console.log(`  Severity: ${issue.severity}`);
    console.log(`  File: ${issue.file}:${issue.line}`);

    // Check if auto-fixable
    if (!issue.autoFixable && !SAFE_AUTO_FIX_TYPES.includes(issue.type)) {
      console.log('  ⏭️  Skipping: Not safe for auto-fix');
      results.skipped++;
      results.details.push({
        issue,
        status: 'skipped',
        reason: 'Not safe for auto-fix',
      });
      continue;
    }

    if (dryRun) {
      console.log('  🔍 DRY RUN: Would apply fix');
      results.details.push({
        issue,
        status: 'dry_run',
      });
      continue;
    }

    try {
      // Build the Cline prompt
      const prompt = buildFixPrompt(issue);
      
      console.log('  🔧 Applying fix...');
      
      const clineCommand = `cline --prompt "${prompt.replace(/"/g, '\\"').replace(/\n/g, '\\n')}" --file "${issue.file}" --auto-approve`;
      
      const output = execSync(clineCommand, {
        encoding: 'utf-8',
        maxBuffer: 10 * 1024 * 1024,
        timeout: 60000, // 1 minute timeout per fix
      });

      console.log('  ✅ Fixed successfully');
      results.fixed++;
      results.details.push({
        issue,
        status: 'fixed',
        output,
      });

    } catch (error) {
      console.log('  ❌ Fix failed:', error.message);
      results.failed++;
      results.details.push({
        issue,
        status: 'failed',
        error: error.message,
      });

      if (stopOnError) {
        console.log('\n⛔ Stopping due to error (--stop-on-error flag)');
        break;
      }
    }
  }

  // Print summary
  console.log('\n=====================================');
  console.log('📊 SUMMARY');
  console.log('=====================================');
  console.log(`Total issues:  ${results.total}`);
  console.log(`Fixed:         ${results.fixed} ✅`);
  console.log(`Failed:        ${results.failed} ❌`);
  console.log(`Skipped:       ${results.skipped} ⏭️`);
  console.log(`Success rate:  ${((results.fixed / (results.total - results.skipped)) * 100 || 0).toFixed(1)}%`);

  return results;
}

function buildFixPrompt(issue) {
  return `
Fix the following code issue:

FILE: ${issue.file}
LINE: ${issue.line}
TYPE: ${issue.type}
SEVERITY: ${issue.severity}

ISSUE:
${issue.message}

${issue.suggestion ? `SUGGESTED FIX:\n${issue.suggestion}\n` : ''}

REQUIREMENTS:
1. Apply a minimal, targeted fix
2. Don't modify unrelated code
3. Follow the project's coding conventions
4. Ensure the fix is complete and doesn't introduce new issues
5. Add comments only if the fix isn't self-explanatory
`.trim();
}

// Parse command line arguments
function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    issues: null,
    stdin: false,
    dryRun: false,
    stopOnError: false,
    json: false,
  };

  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case '--issues':
        options.issues = args[++i];
        break;
      case '--stdin':
        options.stdin = true;
        break;
      case '--dry-run':
        options.dryRun = true;
        break;
      case '--stop-on-error':
        options.stopOnError = true;
        break;
      case '--json':
        options.json = true;
        break;
      case '--help':
        options.help = true;
        break;
    }
  }

  return options;
}

async function readStdin() {
  return new Promise((resolve) => {
    let data = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk) => { data += chunk; });
    process.stdin.on('end', () => { resolve(data); });
    
    // Timeout after 5 seconds if no input
    setTimeout(() => resolve(data), 5000);
  });
}

async function main() {
  const options = parseArgs();

  if (options.help) {
    console.log(`
Self-Healing Code Agent - Batch Fix

Usage:
  node batch-fix.js --issues '<json array>' [options]
  echo '<json array>' | node batch-fix.js --stdin [options]

Options:
  --issues <json>    JSON array of issues to fix
  --stdin            Read issues from stdin
  --dry-run          Show what would be fixed without making changes
  --stop-on-error    Stop processing on first error
  --json             Output results as JSON
  --help             Show this help message

Issue format:
  {
    "id": "issue-1",
    "severity": "critical|high|medium|low",
    "type": "sql_injection|xss|hardcoded_secret|...",
    "file": "path/to/file.js",
    "line": 42,
    "message": "Description of the issue",
    "suggestion": "Optional suggested fix",
    "autoFixable": true
  }

Example:
  node batch-fix.js --issues '[{"type":"sql_injection","file":"api.js","line":10,"message":"SQL injection","severity":"critical"}]'
`);
    process.exit(0);
  }

  let issuesJson;

  if (options.stdin) {
    issuesJson = await readStdin();
  } else if (options.issues) {
    issuesJson = options.issues;
  } else {
    console.error('Error: No issues provided. Use --issues or --stdin');
    process.exit(1);
  }

  let issues;
  try {
    issues = JSON.parse(issuesJson);
    if (!Array.isArray(issues)) {
      issues = [issues];
    }
  } catch (error) {
    console.error('Error: Invalid JSON:', error.message);
    process.exit(1);
  }

  const results = await batchFix(issues, {
    dryRun: options.dryRun,
    stopOnError: options.stopOnError,
  });

  if (options.json) {
    console.log('\n' + JSON.stringify(results, null, 2));
  }

  // Exit with error code if any fixes failed
  process.exit(results.failed > 0 ? 1 : 0);
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});

module.exports = { batchFix, buildFixPrompt };
