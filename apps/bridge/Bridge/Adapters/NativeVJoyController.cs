using System;
using System.Collections.Generic;
using System.IO;
using System.Runtime.InteropServices;
using System.Threading;
using System.Threading.Tasks;
using CoreDX.vJoy.Wrapper;

namespace LanRacingWheel.Bridge.Adapters
{
    /// <summary>
    /// Fast atomic HID report interface implemented by NativeVJoyController (via UpdateVJD)
    /// so all 4 axes and all 128 buttons are pushed in a single kernel IOCTL.
    /// </summary>
    public interface IAtomicVJoyController
    {
        bool CommitReport(int axisX, int axisY, int axisZ, int axisRx, uint buttons0To31, uint buttons32To63, uint buttons64To95, uint buttons96To127);
    }

    /// <summary>
    /// Directly loads the PC's installed vJoyInterface.dll (matching the active vJoy kernel driver, e.g. 2.2.2.0)
    /// before falling back to any bundled DLL. Eliminates ABI mismatch where CoreDX.vJoy.Wrapper's bundled
    /// v2.1.8 DLL silently drops SetAxis/SetBtn calls against vJoy 2.2.x drivers.
    /// </summary>
    internal sealed class NativeVJoyController : IVJoyController, IAtomicVJoyController
    {
        private const uint HID_USAGE_X = 0x30;
        private const uint HID_USAGE_Y = 0x31;
        private const uint HID_USAGE_Z = 0x32;
        private const uint HID_USAGE_RX = 0x33;
        private const uint HID_USAGE_RY = 0x34;
        private const uint HID_USAGE_RZ = 0x35;
        private const uint HID_USAGE_SL0 = 0x36;
        private const uint HID_USAGE_SL1 = 0x37;
        private const uint HID_USAGE_WHL = 0x38;

        // VjdStat enum from vJoyInterface.h
        private const int VJD_STAT_OWN = 0;  // Owned by this feeder
        private const int VJD_STAT_FREE = 1; // Free
        private const int VJD_STAT_BUSY = 2; // Owned by another feeder
        private const int VJD_STAT_MISS = 3; // Not installed or disabled

        [StructLayout(LayoutKind.Sequential)]
        private struct JOYSTICK_POSITION_V2
        {
            public byte bDevice;
            public int wThrottle;
            public int wRudder;
            public int wAileron;
            public int wAxisX;
            public int wAxisY;
            public int wAxisZ;
            public int wAxisXRot;
            public int wAxisYRot;
            public int wAxisZRot;
            public int wSlider;
            public int wDial;
            public int wWheel;
            public int wAxisVX;
            public int wAxisVY;
            public int wAxisVZ;
            public int wAxisVBRX;
            public int wAxisVBRY;
            public int wAxisVBRZ;
            public uint lButtons;
            public uint bHats;
            public uint bHatsEx1;
            public uint bHatsEx2;
            public uint bHatsEx3;
            public uint lButtonsEx1;
            public uint lButtonsEx2;
            public uint lButtonsEx3;
        }

        [UnmanagedFunctionPointer(CallingConvention.Cdecl)] private delegate bool FnVJoyEnabled();
        [UnmanagedFunctionPointer(CallingConvention.Cdecl)] private delegate bool FnDriverMatch(ref uint dllVer, ref uint drvVer);
        [UnmanagedFunctionPointer(CallingConvention.Cdecl)] private delegate int FnGetVJDStatus(uint rID);
        [UnmanagedFunctionPointer(CallingConvention.Cdecl)] private delegate bool FnAcquireVJD(uint rID);
        [UnmanagedFunctionPointer(CallingConvention.Cdecl)] private delegate void FnRelinquishVJD(uint rID);
        [UnmanagedFunctionPointer(CallingConvention.Cdecl)] private delegate int FnGetVJDButtonNumber(uint rID);
        [UnmanagedFunctionPointer(CallingConvention.Cdecl)] private delegate int FnGetVJDContPovNumber(uint rID);
        [UnmanagedFunctionPointer(CallingConvention.Cdecl)] private delegate int FnGetVJDDiscPovNumber(uint rID);
        [UnmanagedFunctionPointer(CallingConvention.Cdecl)] private delegate bool FnGetVJDAxisExist(uint rID, uint axis);
        [UnmanagedFunctionPointer(CallingConvention.Cdecl)] private delegate bool FnGetVJDAxisMax(uint rID, uint axis, ref int max);
        [UnmanagedFunctionPointer(CallingConvention.Cdecl)] private delegate bool FnSetAxis(int value, uint rID, uint axis);
        [UnmanagedFunctionPointer(CallingConvention.Cdecl)] private delegate bool FnSetBtn(bool value, uint rID, byte nBtn);
        [UnmanagedFunctionPointer(CallingConvention.Cdecl)] private delegate bool FnSetContPov(uint value, uint rID, byte nPov);
        [UnmanagedFunctionPointer(CallingConvention.Cdecl)] private delegate bool FnSetDiscPov(int value, uint rID, byte nPov);
        [UnmanagedFunctionPointer(CallingConvention.Cdecl)] private delegate bool FnResetVJD(uint rID);
        [UnmanagedFunctionPointer(CallingConvention.Cdecl)] private delegate bool FnResetButtons(uint rID);
        [UnmanagedFunctionPointer(CallingConvention.Cdecl)] private delegate bool FnResetPovs(uint rID);
        [UnmanagedFunctionPointer(CallingConvention.Cdecl)] private delegate bool FnUpdateVJD(uint rID, ref JOYSTICK_POSITION_V2 pData);

        private static readonly object LoadLock = new();
        private static IntPtr _libHandle = IntPtr.Zero;
        private static string _loadedPath = string.Empty;

        private static FnVJoyEnabled? _vJoyEnabled;
        private static FnDriverMatch? _driverMatch;
        private static FnGetVJDStatus? _getVJDStatus;
        private static FnAcquireVJD? _acquireVJD;
        private static FnRelinquishVJD? _relinquishVJD;
        private static FnGetVJDButtonNumber? _getButtonNumber;
        private static FnGetVJDContPovNumber? _getContPovNumber;
        private static FnGetVJDDiscPovNumber? _getDiscPovNumber;
        private static FnGetVJDAxisExist? _getAxisExist;
        private static FnGetVJDAxisMax? _getAxisMax;
        private static FnSetAxis? _setAxis;
        private static FnSetBtn? _setBtn;
        private static FnSetContPov? _setContPov;
        private static FnSetDiscPov? _setDiscPov;
        private static FnResetVJD? _resetVJD;
        private static FnResetButtons? _resetButtons;
        private static FnResetPovs? _resetPovs;
        private static FnUpdateVJD? _updateVJD;

        public uint Id { get; }
        public bool HasRelinquished { get; private set; }
        public long? AxisMaxValue { get; }
        public int ButtonCount { get; }
        public int ContPovCount { get; }
        public int DiscPovCount { get; }
        public bool HasAxisX { get; }
        public bool HasAxisY { get; }
        public bool HasAxisZ { get; }
        public bool HasAxisRx { get; }
        public bool HasAxisRy { get; }
        public bool HasAxisRz { get; }
        public bool HasSlider0 { get; }
        public bool HasSlider1 { get; }
        public bool HasWheel { get; }
        public string LoadedLibraryPath => _loadedPath;

        private NativeVJoyController(uint id)
        {
            Id = id;
            ButtonCount = Math.Max(0, _getButtonNumber?.Invoke(id) ?? 0);
            ContPovCount = Math.Max(0, _getContPovNumber?.Invoke(id) ?? 0);
            DiscPovCount = Math.Max(0, _getDiscPovNumber?.Invoke(id) ?? 0);

            HasAxisX = _getAxisExist?.Invoke(id, HID_USAGE_X) ?? false;
            HasAxisY = _getAxisExist?.Invoke(id, HID_USAGE_Y) ?? false;
            HasAxisZ = _getAxisExist?.Invoke(id, HID_USAGE_Z) ?? false;
            HasAxisRx = _getAxisExist?.Invoke(id, HID_USAGE_RX) ?? false;
            HasAxisRy = _getAxisExist?.Invoke(id, HID_USAGE_RY) ?? false;
            HasAxisRz = _getAxisExist?.Invoke(id, HID_USAGE_RZ) ?? false;
            HasSlider0 = _getAxisExist?.Invoke(id, HID_USAGE_SL0) ?? false;
            HasSlider1 = _getAxisExist?.Invoke(id, HID_USAGE_SL1) ?? false;
            HasWheel = _getAxisExist?.Invoke(id, HID_USAGE_WHL) ?? false;

            int max = 32767;
            if (_getAxisMax != null && _getAxisMax(id, HID_USAGE_X, ref max) && max > 0)
            {
                AxisMaxValue = max;
            }
            else
            {
                AxisMaxValue = 32767L;
            }
        }

        private static T Bind<T>(IntPtr handle, string exportName) where T : Delegate
        {
            IntPtr ptr = NativeLibrary.GetExport(handle, exportName);
            return Marshal.GetDelegateForFunctionPointer<T>(ptr);
        }

        private static T? TryBind<T>(IntPtr handle, string exportName) where T : Delegate
        {
            return NativeLibrary.TryGetExport(handle, exportName, out IntPtr ptr)
                ? Marshal.GetDelegateForFunctionPointer<T>(ptr)
                : null;
        }

        private static IEnumerable<string> CandidateDllPaths()
        {
            string arch = Environment.Is64BitProcess ? "x64" : "x86";
            string pf = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles);
            string pf86 = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86);

            // 1. Prefer the PC's installed vJoyInterface.dll so DllVer matches the installed kernel driver (e.g. 2.2.2.0)
            if (!string.IsNullOrEmpty(pf))
                yield return Path.Combine(pf, "vJoy", arch, "vJoyInterface.dll");
            if (!string.IsNullOrEmpty(pf86))
                yield return Path.Combine(pf86, "vJoy", arch, "vJoyInterface.dll");
            yield return Path.Combine(@"C:\Program Files\vJoy", arch, "vJoyInterface.dll");

            // 2. Fallback to bundled DLL shipped alongside Bridge.exe
            yield return Path.Combine(AppContext.BaseDirectory, arch, "vJoyInterface.dll");
            yield return Path.Combine(AppContext.BaseDirectory, "vJoyInterface.dll");
        }

        private static void EnsureLoaded()
        {
            lock (LoadLock)
            {
                if (_libHandle != IntPtr.Zero) return;

                foreach (string candidate in CandidateDllPaths())
                {
                    if (!File.Exists(candidate)) continue;
                    if (NativeLibrary.TryLoad(candidate, out IntPtr handle))
                    {
                        _libHandle = handle;
                        _loadedPath = candidate;
                        break;
                    }
                }

                if (_libHandle == IntPtr.Zero)
                {
                    if (NativeLibrary.TryLoad("vJoyInterface.dll", out IntPtr handle))
                    {
                        _libHandle = handle;
                        _loadedPath = "vJoyInterface.dll";
                    }
                    else
                    {
                        throw new DllNotFoundException("Không tìm thấy vJoyInterface.dll. Vui lòng cài đặt vJoy Driver.");
                    }
                }

                _vJoyEnabled = Bind<FnVJoyEnabled>(_libHandle, "vJoyEnabled");
                _driverMatch = TryBind<FnDriverMatch>(_libHandle, "DriverMatch");
                _getVJDStatus = TryBind<FnGetVJDStatus>(_libHandle, "GetVJDStatus");
                _acquireVJD = Bind<FnAcquireVJD>(_libHandle, "AcquireVJD");
                _relinquishVJD = Bind<FnRelinquishVJD>(_libHandle, "RelinquishVJD");
                _getButtonNumber = Bind<FnGetVJDButtonNumber>(_libHandle, "GetVJDButtonNumber");
                _getContPovNumber = TryBind<FnGetVJDContPovNumber>(_libHandle, "GetVJDContPovNumber");
                _getDiscPovNumber = TryBind<FnGetVJDDiscPovNumber>(_libHandle, "GetVJDDiscPovNumber");
                _getAxisExist = Bind<FnGetVJDAxisExist>(_libHandle, "GetVJDAxisExist");
                _getAxisMax = TryBind<FnGetVJDAxisMax>(_libHandle, "GetVJDAxisMax");
                _setAxis = Bind<FnSetAxis>(_libHandle, "SetAxis");
                _setBtn = Bind<FnSetBtn>(_libHandle, "SetBtn");
                _setContPov = TryBind<FnSetContPov>(_libHandle, "SetContPov");
                _setDiscPov = TryBind<FnSetDiscPov>(_libHandle, "SetDiscPov");
                _resetVJD = TryBind<FnResetVJD>(_libHandle, "ResetVJD");
                _resetButtons = TryBind<FnResetButtons>(_libHandle, "ResetButtons");
                _resetPovs = TryBind<FnResetPovs>(_libHandle, "ResetPovs");
                _updateVJD = TryBind<FnUpdateVJD>(_libHandle, "UpdateVJD");
            }
        }

        public static NativeVJoyController Acquire(uint deviceId = 1)
        {
            EnsureLoaded();

            if (_vJoyEnabled == null || !_vJoyEnabled())
            {
                throw new Exception("vJoy chưa được bật hoặc driver vJoy chưa hoạt động.");
            }

            if (_driverMatch != null)
            {
                uint dllVer = 0, drvVer = 0;
                bool matched = _driverMatch(ref dllVer, ref drvVer);
                Console.WriteLine($"[VJoyAdapter] Loaded {_loadedPath} (Dll=0x{dllVer:X}, Drv=0x{drvVer:X}, Match={matched})");
            }

            if (_getVJDStatus != null)
            {
                int status = _getVJDStatus(deviceId);
                if (status == VJD_STAT_BUSY)
                {
                    throw new Exception($"vJoy Device {deviceId} đang bị ứng dụng khác chiếm dụng. Hãy đóng ứng dụng đó rồi thử lại.");
                }
                if (status == VJD_STAT_MISS)
                {
                    throw new Exception($"vJoy Device {deviceId} chưa được bật trong Configure vJoy.");
                }
                if (status == VJD_STAT_OWN)
                {
                    // Re-acquiring an already-owned handle in this process is safe
                    return new NativeVJoyController(deviceId);
                }
            }

            if (_acquireVJD == null || !_acquireVJD(deviceId))
            {
                throw new Exception($"Không thể kết nối vJoy Device {deviceId}. Hãy kiểm tra thiết lập vJoy.");
            }

            return new NativeVJoyController(deviceId);
        }

        public bool CommitReport(int axisX, int axisY, int axisZ, int axisRx, uint buttons0To31, uint buttons32To63, uint buttons64To95, uint buttons96To127)
        {
            if (HasRelinquished) return false;
            if (_updateVJD != null)
            {
                var pos = new JOYSTICK_POSITION_V2
                {
                    bDevice = (byte)Id,
                    wAxisX = HasAxisX ? axisX : 0,
                    wAxisY = HasAxisY ? axisY : 0,
                    wAxisZ = HasAxisZ ? axisZ : 0,
                    wAxisXRot = HasAxisRx ? axisRx : 0,
                    lButtons = buttons0To31,
                    lButtonsEx1 = buttons32To63,
                    lButtonsEx2 = buttons64To95,
                    lButtonsEx3 = buttons96To127,
                    bHats = 0xFFFFFFFFu,
                    bHatsEx1 = 0xFFFFFFFFu,
                    bHatsEx2 = 0xFFFFFFFFu,
                    bHatsEx3 = 0xFFFFFFFFu
                };
                return _updateVJD(Id, ref pos);
            }

            // Fallback if UpdateVJD is somehow unavailable
            bool ok = true;
            if (HasAxisX) ok &= SetAxisX(axisX);
            if (HasAxisY) ok &= SetAxisY(axisY);
            if (HasAxisZ) ok &= SetAxisZ(axisZ);
            if (HasAxisRx) ok &= SetAxisRx(axisRx);
            return ok;
        }

        public bool SetAxisX(int value) => !HasRelinquished && (_setAxis?.Invoke(value, Id, HID_USAGE_X) ?? false);
        public bool SetAxisY(int value) => !HasRelinquished && (_setAxis?.Invoke(value, Id, HID_USAGE_Y) ?? false);
        public bool SetAxisZ(int value) => !HasRelinquished && (_setAxis?.Invoke(value, Id, HID_USAGE_Z) ?? false);
        public bool SetAxisRx(int value) => !HasRelinquished && (_setAxis?.Invoke(value, Id, HID_USAGE_RX) ?? false);
        public bool SetAxisRy(int value) => !HasRelinquished && (_setAxis?.Invoke(value, Id, HID_USAGE_RY) ?? false);
        public bool SetAxisRz(int value) => !HasRelinquished && (_setAxis?.Invoke(value, Id, HID_USAGE_RZ) ?? false);
        public bool SetSlider0(int value) => !HasRelinquished && (_setAxis?.Invoke(value, Id, HID_USAGE_SL0) ?? false);
        public bool SetSlider1(int value) => !HasRelinquished && (_setAxis?.Invoke(value, Id, HID_USAGE_SL1) ?? false);
        public bool SetWheel(int value) => !HasRelinquished && (_setAxis?.Invoke(value, Id, HID_USAGE_WHL) ?? false);

        public bool PressButton(uint buttonId) => !HasRelinquished && buttonId <= 128 && (_setBtn?.Invoke(true, Id, (byte)buttonId) ?? false);
        public bool ReleaseButton(uint buttonId) => !HasRelinquished && buttonId <= 128 && (_setBtn?.Invoke(false, Id, (byte)buttonId) ?? false);

        public bool ClickButton(uint buttonId, int ms)
        {
            if (!PressButton(buttonId)) return false;
            Thread.Sleep(Math.Max(1, ms));
            return ReleaseButton(buttonId);
        }

        public async Task<bool> ClickButtonAsync(uint buttonId, int ms, CancellationToken ct)
        {
            if (!PressButton(buttonId)) return false;
            await Task.Delay(Math.Max(1, ms), ct);
            return ReleaseButton(buttonId);
        }

        public bool SetContPov(int pov, uint val) => !HasRelinquished && (_setContPov?.Invoke(val, Id, (byte)pov) ?? false);
        public bool SetDiscPov(int pov, uint val) => !HasRelinquished && (_setDiscPov?.Invoke((int)val, Id, (byte)pov) ?? false);
        public bool Reset() => !HasRelinquished && (_resetVJD?.Invoke(Id) ?? false);
        public bool ResetButtons() => !HasRelinquished && (_resetButtons?.Invoke(Id) ?? false);
        public bool ResetPovs() => !HasRelinquished && (_resetPovs?.Invoke(Id) ?? false);

        public void Dispose()
        {
            if (HasRelinquished) return;
            HasRelinquished = true;
            try { _relinquishVJD?.Invoke(Id); } catch { }
        }
    }
}
