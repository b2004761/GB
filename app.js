const $ = id => document.getElementById(id);
const esc = value => String(value).replace(/[<>&'\"]/g, ch => ({'<':'&lt;','>':'&gt;','&':'&amp;',"'":'&apos;','"':'&quot;'}[ch]));
const bool = value => value ? '<true/>' : '<false/>';
const uuid = () => crypto.randomUUID().toUpperCase();

function readIcon(file) {
  if (!file) return Promise.resolve('');
  if (file.size > 2 * 1024 * 1024) return Promise.reject(new Error('Icon phải nhỏ hơn 2 MB.'));
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc icon.'));
    reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
    reader.readAsDataURL(file);
  });
}

function dataBlock(base64) {
  if (!base64) return '';
  const wrapped = base64.match(/.{1,68}/g).join('\n            ');
  return `\n        <key>Icon</key>\n        <data>\n            ${wrapped}\n        </data>`;
}

$('builder').addEventListener('submit', async event => {
  event.preventDefault();
  const status = $('status');
  try {
    const target = new URL($('url').value.trim());
    if (!['https:', 'http:'].includes(target.protocol)) throw new Error('URL phải bắt đầu bằng https:// hoặc http://');
    const label = $('label').value.trim();
    if (!label) throw new Error('Hãy nhập tên hiển thị.');
    status.textContent = 'Đang tạo cấu hình…';
    const icon = await readIcon($('icon').files[0]);
    const payloadId = `com.kayato.webclip.${uuid().toLowerCase()}`;
    const profileId = `com.kayato.profile.${uuid().toLowerCase()}`;
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>PayloadContent</key>
  <array>
    <dict>
      <key>FullScreen</key>${bool($('fullscreen').checked)}
      <key>IsRemovable</key>${bool($('removable').checked)}
      <key>Label</key><string>${esc(label)}</string>
      <key>Precomposed</key>${bool($('precomposed').checked)}
      <key>URL</key><string>${esc(target.href)}</string>${dataBlock(icon)}
      <key>PayloadDescription</key><string>${esc($('description').value.trim())}</string>
      <key>PayloadDisplayName</key><string>${esc(label)}</string>
      <key>PayloadIdentifier</key><string>${payloadId}</string>
      <key>PayloadType</key><string>com.apple.webClip.managed</string>
      <key>PayloadUUID</key><string>${uuid()}</string>
      <key>PayloadVersion</key><integer>1</integer>
    </dict>
  </array>
  <key>PayloadDescription</key><string>${esc($('description').value.trim())}</string>
  <key>PayloadDisplayName</key><string>${esc(label)} Web Clip</string>
  <key>PayloadIdentifier</key><string>${profileId}</string>
  <key>PayloadOrganization</key><string>${esc($('organization').value.trim())}</string>
  <key>PayloadRemovalDisallowed</key><false/>
  <key>PayloadType</key><string>Configuration</string>
  <key>PayloadUUID</key><string>${uuid()}</string>
  <key>PayloadVersion</key><integer>1</integer>
</dict>
</plist>`;
    const blob = new Blob([xml], {type: 'application/x-apple-aspen-config'});
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${label.replace(/[^a-z0-9_-]+/gi, '-').replace(/^-|-$/g, '') || 'webclip'}.mobileconfig`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 2000);
    status.textContent = 'Đã tạo file. Hãy mở file bằng Cài đặt trên iPhone/iPad.';
  } catch (error) {
    status.textContent = error.message || 'Không thể tạo cấu hình.';
  }
});
