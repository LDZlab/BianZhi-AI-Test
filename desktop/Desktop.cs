using System;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Diagnostics;
using System.Drawing;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;
using System.Runtime.InteropServices;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("辨智 AI Test")]
[assembly: AssemblyProduct("辨智 AI Test")]
[assembly: AssemblyVersion("1.5.0.0")]

class Desktop : Form {
    static readonly string data = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "Bianzhi.data");
    static readonly string app = Path.Combine(data, "app-" + Build.Id);
    static readonly bool test = Array.IndexOf(Environment.GetCommandLineArgs(), "--self-test") >= 0;
    const string Caption = "辨智 · AI Test";
    [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
    [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr h);
    [DllImport("user32.dll")] static extern bool ShowWindow(IntPtr h, int n);
    [DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);
    [DllImport("kernel32.dll", CharSet=CharSet.Unicode)] static extern IntPtr LoadLibrary(string path);
    Process host;
    bool stopping;
    Label status = new Label { Dock=DockStyle.Fill,TextAlign=ContentAlignment.MiddleCenter,
        Font=new Font("Microsoft YaHei UI",14), ForeColor=Color.FromArgb(36,60,145) };
    static void Log(string s) {
        if(test) File.AppendAllText(Path.Combine(data,"self-test.log"),s+Environment.NewLine);
    }
    [STAThread]
    static void Main(){
        SetProcessDPIAware();
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        bool owner;
        using(var mutex=new Mutex(true,@"Local\Bianzhi-"+Build.Id+"-"+AppDomain.CurrentDomain.BaseDirectory.ToUpperInvariant().GetHashCode(),out owner)){
            if(!owner){
                foreach(var p in Process.GetProcessesByName(Process.GetCurrentProcess().ProcessName)){
                    if(p.MainWindowHandle==IntPtr.Zero || p.MainWindowTitle!=Caption) continue;
                    if(IsIconic(p.MainWindowHandle)) ShowWindow(p.MainWindowHandle,9);
                    SetForegroundWindow(p.MainWindowHandle);break;
                }
                return;
            }
            AppDomain.CurrentDomain.AssemblyResolve += delegate(object o,ResolveEventArgs e){
                var name = new AssemblyName(e.Name).Name;
                if(name=="Microsoft.Web.WebView2.Core" || name=="Microsoft.Web.WebView2.WinForms")
                    return Assembly.LoadFrom(Path.Combine(app,name+".dll"));
                return null;
            };
            Application.Run(new Desktop());
        }
    }
    Desktop(){
        Text=Caption; Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        StartPosition=FormStartPosition.CenterScreen;
        var area=Screen.PrimaryScreen.WorkingArea;
        Size=new Size(Math.Min(1230,area.Width-30),Math.Min(930,area.Height-30));
        MinimumSize=new Size(540,500);
        BackColor=Color.FromArgb(245,247,252);
        Controls.Add(status);
        status.Text=Directory.Exists(app)?"正在启动辨智…":"首次启动，正在准备本地运行环境…";
        Shown+=Open;
        FormClosing+=delegate {stopping=true; if(host!=null)try{host.StandardInput.Close();if(!host.WaitForExit(900))host.Kill();}catch{}};
    }
    static void Unpack(){
        Directory.CreateDirectory(data);
        if(Directory.Exists(app))return;
        var stage=app+"-"+Guid.NewGuid().ToString("N");
        using(var s=Assembly.GetExecutingAssembly().GetManifestResourceStream("bundle"))
        using(var zip=new ZipArchive(s,ZipArchiveMode.Read))zip.ExtractToDirectory(stage);
        Directory.Move(stage,app);
    }
    void Fail(Exception ex){
        if(stopping)return;
        if(test){Log(ex.ToString());Environment.ExitCode=1;}
        else MessageBox.Show(this,ex.Message+"\n请将 EXE 放在可写目录，并检查 Microsoft Edge WebView2 运行时。",Caption,MessageBoxButtons.OK,MessageBoxIcon.Error);
        Close();
    }
    async void Open(object sender,EventArgs e){
        try{
            await Task.Run((Action)Unpack);
            if(stopping)return;
            if(LoadLibrary(Path.Combine(app,"WebView2Loader.dll"))==IntPtr.Zero)throw new Exception("无法加载 WebView2 组件。");
            var psi=new ProcessStartInfo(Path.Combine(app,"runtime","node.exe"),"host.js"){
                WorkingDirectory=app,UseShellExecute=false,CreateNoWindow=true,
                RedirectStandardOutput=true,RedirectStandardInput=true
            };
            host=Process.Start(psi);
            var read=host.StandardOutput.ReadLineAsync();
            if(await Task.WhenAny(read,Task.Delay(15000))!=read)throw new Exception("本地服务启动超时。");
            if(stopping)return;
            int port=int.Parse(await read);
            Log("host="+host.Id+" port="+port);
            await Display("http://127.0.0.1:"+port+"/");
        }catch(Exception ex){Fail(ex);}
    }
    async Task Display(string home){
        var browser=new WebView2{Dock=DockStyle.Fill};
        Controls.Add(browser);
        var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(data,"profile"));
        if(stopping)return;
        await browser.EnsureCoreWebView2Async(env);
        var core=browser.CoreWebView2;
        core.Settings.AreDefaultContextMenusEnabled=false;
        core.Settings.AreDevToolsEnabled=false;
        core.Settings.IsPasswordAutosaveEnabled=false;
        core.Settings.IsGeneralAutofillEnabled=false;
        core.Settings.IsStatusBarEnabled=false;
        core.NewWindowRequested+=(o,e)=>{
            e.Handled=true;
            const string repo="https://github.com/aumbachandersjesus-prog/BianZhi-AI-Test";
            if(!e.IsUserInitiated || (e.Uri!=repo && e.Uri!=repo+"/releases/latest"))return;
            try{Process.Start(new ProcessStartInfo(e.Uri){UseShellExecute=true});}
            catch{MessageBox.Show(this,e.Uri,Caption);}
        };
        core.NavigationStarting+=(o,e)=>{if(!e.Uri.StartsWith(home,StringComparison.Ordinal))e.Cancel=true;};
        core.NavigationCompleted+=async (o,e)=>{
            try{
                if(!e.IsSuccess)throw new Exception("加载失败 "+e.WebErrorStatus);
                status.Hide();browser.BringToFront();browser.Focus();
                if(!test)return;
                for(int i=0;i<100;i++){
                    if(await core.ExecuteScriptAsync("document.querySelectorAll('.card').length")=="6")break;
                    await Task.Delay(100);
                }
                Log(await core.ExecuteScriptAsync("document.title+' cards='+document.querySelectorAll('.card').length"));
                if(Array.IndexOf(Environment.GetCommandLineArgs(),"--check-github")>=0){
                    await core.ExecuteScriptAsync("document.querySelector('[data-nav=coverage]').click()");
                    await Task.Delay(350);
                    await core.ExecuteScriptAsync("document.getElementById('syncBank').click()");
                    for(int i=0;i<510;i++){
                        if(await core.ExecuteScriptAsync("document.getElementById('syncBank').disabled")=="false")break;
                        await Task.Delay(250);
                    }
                    Log(await core.ExecuteScriptAsync("document.getElementById('updateNote').innerText"));
                    if(await core.ExecuteScriptAsync("!!info.update.checked")!="true")throw new Exception("GitHub 更新检查失败");
                    using(var file=File.Create(Path.Combine(data,"update.png")))await core.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,file);
                    await core.ExecuteScriptAsync("document.querySelector('[data-nav=home]').click()");
                }
                using(var shot=File.Create(Path.Combine(data,"window.png")))await core.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,shot);
                await core.ExecuteScriptAsync("document.getElementById('logicCard').click()");
                await Task.Delay(700);
                await core.ExecuteScriptAsync("document.getElementById('a0').value='[0,0,0,0,0]'; document.getElementById('next').click()");
                await Task.Delay(800);
                if(await core.ExecuteScriptAsync("!!document.getElementById('repeat')")!="true")throw new Exception("评分失败");
                Log("PASS");Close();
            }catch(Exception ex){Fail(ex);}
        };
        core.Navigate(home);
    }
}
