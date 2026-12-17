$ErrorActionPreference = 'Stop'
Add-Type @'
using System;
using System.Diagnostics;
using System.Runtime.InteropServices;
public static class WheelForeground {
  private delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);
  [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("user32.dll")] static extern bool EnumChildWindows(IntPtr hWndParent, EnumWindowsProc lpEnumFunc, IntPtr lParam);
  public static uint Pid() {
    IntPtr hwnd = GetForegroundWindow();
    if (hwnd == IntPtr.Zero) return 0;
    uint pid; GetWindowThreadProcessId(hwnd, out pid);
    try {
      using (var proc = Process.GetProcessById((int)pid)) {
        if (string.Equals(proc.ProcessName, "ApplicationFrameHost", StringComparison.OrdinalIgnoreCase)) {
          uint childPid = pid;
          EnumChildWindows(hwnd, (child, _) => {
            uint cpid; GetWindowThreadProcessId(child, out cpid);
            if (cpid != 0 && cpid != pid) { childPid = cpid; return false; }
            return true;
          }, IntPtr.Zero);
          return childPid;
        }
      }
    } catch {}
    return pid;
  }
}
'@
while ($true) {
  try {
    $items = @(Get-Process | ForEach-Object { @{name=($_.ProcessName + '.exe');pid=$_.Id} })
    @{processes=$items;foregroundPid=[WheelForeground]::Pid()} | ConvertTo-Json -Depth 4 -Compress
  } catch { @{error=$_.Exception.Message} | ConvertTo-Json -Compress }
  Start-Sleep -Seconds 1
}
