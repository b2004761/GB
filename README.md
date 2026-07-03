# Kayato Web Clip Builder

Static, client-side generator for iOS/iPadOS Web Clip configuration profiles. Open `index.html` through an HTTPS web server, complete the form, and download the generated `.mobileconfig` file.

The generated profile contains only a `com.apple.webClip.managed` payload. It does not include VPN, certificates, MDM enrollment, or device restrictions. Profiles are unsigned; verify the displayed URL before installing.

For local testing:

```powershell
py -m http.server 8787 --directory mobileconfig-webclip
```

Then open `http://127.0.0.1:8787` on the computer. iPhone installation should be served from a trusted HTTPS domain.
