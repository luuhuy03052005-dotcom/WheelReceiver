; WheelReceiver Custom NSIS Driver Selection & Auto-Configuration Page
; Detects pre-installed ViGEmBus & vJoy drivers, prompts user with clear notes,
; requires explicit choice when existing drivers are detected, and applies standard vJoy config.

!include "nsDialogs.nsh"
!include "LogicLib.nsh"

!macro customPageAfterChangeDir
  Var WheelDriverDialog
  Var ChkVigem
  Var ChkVjoyInstall
  Var ChkVjoyConfig
  Var LblVigemNote
  Var LblVjoyNote
  Var LblFooterNote

  Var VigemInstalled
  Var VjoyInstalled
  Var DoInstallVigem
  Var DoInstallVjoy
  Var DoConfigVjoy

  Page custom WheelDriverPageCreate WheelDriverPageLeave

  Function DetectExistingDrivers
    SetRegView 64
    ReadRegStr $0 HKLM "SYSTEM\CurrentControlSet\Services\ViGEmBus" "ImagePath"
    ${If} $0 != ""
      StrCpy $VigemInstalled 1
    ${Else}
      StrCpy $VigemInstalled 0
    ${EndIf}

    ReadRegStr $1 HKLM "SYSTEM\CurrentControlSet\Services\vjoy" "ImagePath"
    ${If} $1 != ""
      StrCpy $VjoyInstalled 1
    ${ElseIf} ${FileExists} "$PROGRAMFILES64\vJoy\x64\vJoyConfig.exe"
      StrCpy $VjoyInstalled 1
    ${Else}
      StrCpy $VjoyInstalled 0
    ${EndIf}

    ${If} $VigemInstalled == 1
      StrCpy $DoInstallVigem 0
    ${Else}
      StrCpy $DoInstallVigem 1
    ${EndIf}

    ${If} $VjoyInstalled == 1
      StrCpy $DoInstallVjoy 0
      StrCpy $DoConfigVjoy 1
    ${Else}
      StrCpy $DoInstallVjoy 1
      StrCpy $DoConfigVjoy 1
    ${EndIf}
  FunctionEnd

  Function WheelDriverPageCreate
    Call DetectExistingDrivers
    !insertmacro MUI_HEADER_TEXT "Chọn Driver tay cầm / vô-lăng ảo" "Tick vào driver bạn muốn cài đặt. Bạn cũng có thể cài lại sau trong Wheel Receiver."

    nsDialogs::Create 1018
    Pop $WheelDriverDialog
    ${If} $WheelDriverDialog == error
      Abort
    ${EndIf}

    ; Section 1: ViGEmBus (XInput)
    ${If} $VigemInstalled == 1
      ${NSD_CreateCheckbox} 0 4u 100% 12u "Ghi đè / Cài lại ViGEmBus Driver (XInput)  [Đã phát hiện trên máy]"
    ${Else}
      ${NSD_CreateCheckbox} 0 4u 100% 12u "Cài đặt ViGEmBus Driver (XInput)  [Khuyên dùng]"
    ${EndIf}
    Pop $ChkVigem
    ${If} $DoInstallVigem == 1
      ${NSD_Check} $ChkVigem
    ${EndIf}

    ${NSD_CreateLabel} 14u 18u 94% 20u "Giả lập tay cầm Xbox 360 — dùng cho Forza Horizon/Motorsport, DiRT, WRC, F1 và game tùy chỉnh. Tự hoạt động ngay sau khi cài."
    Pop $LblVigemNote

    ; Section 2: vJoy
    ${If} $VjoyInstalled == 1
      ${NSD_CreateCheckbox} 0 46u 100% 12u "Ghi đè / Cài lại hoàn toàn vJoy Driver  [Đã phát hiện trên máy]"
    ${Else}
      ${NSD_CreateCheckbox} 0 46u 100% 12u "Cài đặt vJoy Driver (Vô-lăng ảo 70 nút)"
    ${EndIf}
    Pop $ChkVjoyInstall
    ${If} $DoInstallVjoy == 1
      ${NSD_Check} $ChkVjoyInstall
    ${EndIf}

    ${NSD_CreateLabel} 14u 60u 94% 22u "Dùng cho Euro Truck Simulator 2, American Truck Simulator, BeamNG.drive, Assetto Corsa (hỗ trợ đầy đủ hộp số H-pattern & nút cabin)."
    Pop $LblVjoyNote

    ; Section 2b: Auto standard config for vJoy
    ${If} $VjoyInstalled == 1
      ${NSD_CreateCheckbox} 14u 86u 94% 12u "Áp dụng thiết lập chuẩn cho vJoy hiện tại (Device 1: X, Y, Z, Rx · 70 nút)"
    ${Else}
      ${NSD_CreateCheckbox} 14u 86u 94% 12u "Tự động áp dụng thiết lập chuẩn sau khi cài (Device 1: X, Y, Z, Rx · 70 nút)"
    ${EndIf}
    Pop $ChkVjoyConfig
    ${If} $DoConfigVjoy == 1
      ${NSD_Check} $ChkVjoyConfig
    ${EndIf}

    ${NSD_CreateLabel} 0 110u 100% 24u "Lưu ý: Nếu máy đã cài vJoy nhưng cấu hình chưa đủ 70 nút/4 trục, Wheel Receiver sẽ yêu cầu bạn thiết lập chuẩn hoặc ghi đè trước khi lái bằng vJoy. Có thể chỉnh lại nâng cao trong Receiver."
    Pop $LblFooterNote

    nsDialogs::Show
  FunctionEnd

  Function WheelDriverPageLeave
    ${NSD_GetState} $ChkVigem $DoInstallVigem
    ${NSD_GetState} $ChkVjoyInstall $DoInstallVjoy
    ${NSD_GetState} $ChkVjoyConfig $DoConfigVjoy
  FunctionEnd
!macroend

!macro customInstall
  !ifndef BUILD_UNINSTALLER
    ; Skip driver setup during silent auto-updates (/S) so app updates finish cleanly in seconds
    ${IfNot} ${Silent}
      SetRegView 64

      ; Stop any running Bridge process so vJoy Device 1 is not BUSY during setup
      ${If} $DoInstallVjoy == 1
      ${OrIf} $DoConfigVjoy == 1
        nsExec::ExecToLog 'taskkill /F /IM Bridge.exe'
        Sleep 400
      ${EndIf}

      ; 1. Install ViGEmBus (Advanced Installer bundle -> /exenoui /qn /norestart)
      ${If} $DoInstallVigem == 1
        ${If} ${FileExists} "$INSTDIR\resources\drivers\ViGEmBus_Setup.exe"
          DetailPrint "Đang cài đặt ViGEmBus Driver (Tay cầm Xbox)..."
          ExecWait '"$INSTDIR\resources\drivers\ViGEmBus_Setup.exe" /exenoui /qn /norestart' $0
          DetailPrint "Hoàn tất cài đặt ViGEmBus Driver."
        ${Else}
          DetailPrint "Bạn có thể cài đặt ViGEmBus Driver trực tiếp trong mục Driver của Wheel Receiver."
        ${EndIf}
      ${EndIf}

      ; 2. Install vJoy (Inno Setup -> /VERYSILENT /SUPPRESSMSGBOXES /NORESTART /SP-)
      ${If} $DoInstallVjoy == 1
        ${If} ${FileExists} "$INSTDIR\resources\drivers\vJoySetup.exe"
          DetailPrint "Đang cài đặt vJoy Driver (Vô-lăng ảo 70 nút)..."
          ExecWait '"$INSTDIR\resources\drivers\vJoySetup.exe" /VERYSILENT /SUPPRESSMSGBOXES /NORESTART /SP-' $1
          DetailPrint "Hoàn tất cài đặt vJoy Driver."
          Sleep 2000
        ${Else}
          DetailPrint "Bạn có thể cài đặt vJoy Driver trực tiếp trong mục Driver của Wheel Receiver."
        ${EndIf}
      ${EndIf}

      ; 3. Apply standard vJoy Device 1 configuration (X, Y, Z, Rx, 70 buttons)
      ${If} $DoConfigVjoy == 1
      ${OrIf} $DoInstallVjoy == 1
        StrCpy $3 ""
        ${If} ${FileExists} "$PROGRAMFILES64\vJoy\x64\vJoyConfig.exe"
          StrCpy $3 "$PROGRAMFILES64\vJoy\x64\vJoyConfig.exe"
        ${ElseIf} ${FileExists} "$PROGRAMFILES64\vJoy\x86\vJoyConfig.exe"
          StrCpy $3 "$PROGRAMFILES64\vJoy\x86\vJoyConfig.exe"
        ${ElseIf} ${FileExists} "$PROGRAMFILES\vJoy\x64\vJoyConfig.exe"
          StrCpy $3 "$PROGRAMFILES\vJoy\x64\vJoyConfig.exe"
        ${EndIf}

        ${If} $3 != ""
          DetailPrint "Đang áp dụng cấu hình chuẩn cho vJoy (4 trục · 70 nút)..."
          ExecWait '"$3" enable on'
          Sleep 500
          ExecWait '"$3" 1 -f -a X Y Z Rx -b 70' $2
          ${If} $2 != 0
            Sleep 1000
            ExecWait '"$3" 1 -f -a X Y Z Rx -b 70' $2
          ${EndIf}
          DetailPrint "Hoàn tất áp dụng cấu hình chuẩn cho vJoy."
        ${Else}
          DetailPrint "Vui lòng mở mục Driver trong Wheel Receiver để áp dụng cấu hình chuẩn cho vJoy."
        ${EndIf}
      ${EndIf}
    ${EndIf}
  !endif
!macroend
