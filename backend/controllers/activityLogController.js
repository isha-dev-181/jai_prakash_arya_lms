import fs from 'fs';
import path from 'path';

/**
 * Save user/visitor activity logs received from Web/Mobile apps.
 * Expects { logs: Array } in req.body.
 */
export const saveActivityLogs = async (req, res) => {
  try {
    let logs = req.body?.logs;
    
    // If sent as raw buffer / string from beacon
    if (typeof req.body === 'string') {
      try {
        const parsed = JSON.parse(req.body);
        logs = parsed.logs;
      } catch (e) {
        // ignore parse error
      }
    }

    if (!logs || !Array.isArray(logs)) {
      return res.status(200).json({ success: true, message: 'No logs to save.' });
    }

    if (logs.length === 0) {
      return res.status(200).json({ success: true, message: 'No logs to save.' });
    }

    const logDir = path.join(process.cwd(), 'logs');
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }

    // Daily user log file: YYYY-MM-DD
    const dateStr = new Date().toISOString().split('T')[0];
    const logFilePath = path.join(logDir, `user_activity_${dateStr}.log`);

    // Format logs as Newline-Delimited JSON (NDJSON)
    const logLines = logs.map(log => JSON.stringify({
      ...log,
      serverReceivedAt: new Date().toISOString(),
      ip: req.ip || req.headers['x-forwarded-for'] || '',
    })).join('\n') + '\n';

    fs.appendFile(logFilePath, logLines, 'utf8', (err) => {
      if (err) {
        console.error('[ActivityLog] Error writing logs to file:', err);
      }
    });

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('[ActivityLog] Controller error:', error);
    return res.status(200).json({ success: false, message: 'Internal Server Error' });
  }
};
