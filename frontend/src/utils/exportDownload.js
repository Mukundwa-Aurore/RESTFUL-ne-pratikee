function base64ToBytes(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function triggerDownload(bytes, mimeType, filename) {
  const blob = new Blob([bytes], { type: mimeType });
  const objectUrl = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = objectUrl;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(objectUrl);
}

/**
 * Download report via JSON+base64 API (avoids binary proxy issues in dev).
 */
export async function downloadBinaryExport(api, { format, reportType }) {
  const res = await api.get('/reports/export/download', {
    params: { format, type: reportType },
  });

  const payload = res.data?.data;
  if (!payload?.contentBase64) {
    throw new Error(res.data?.error || 'Export returned no file content');
  }

  const bytes = base64ToBytes(payload.contentBase64);

  if (bytes.length === 0) {
    throw new Error('Export returned an empty file');
  }

  if (format === 'pdf') {
    const header = new TextDecoder().decode(bytes.slice(0, 5));
    if (!header.startsWith('%PDF')) {
      throw new Error('Server returned invalid PDF data');
    }
  }

  triggerDownload(bytes, payload.mimeType || (format === 'pdf' ? 'application/pdf' : 'text/csv'), payload.filename);
}

export async function getBinaryExportError(error) {
  return error.response?.data?.error || error.message || 'Export failed';
}
