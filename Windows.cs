using System;
using System.Diagnostics;
using System.IO;
using System.Windows.Forms;
class Launcher {
    [STAThread]
    static void Main(string[] args){
        var folder=AppDomain.CurrentDomain.BaseDirectory;
        var path=Path.Combine(folder,"assets","index.html");
        if(!File.Exists(path)){
            MessageBox.Show("Extract the complete folder, including assets, and try again.","Ludo Offline");
            Environment.Exit(1);
        }
        if(args.Length==1 && args[0]=="--check") return;
        var uri=new Uri(path).AbsoluteUri;
        foreach(string root in new[]{Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86),Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles),Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData)}){
            foreach(string rel in new[]{@"Microsoft\Edge\Application\msedge.exe",@"Google\Chrome\Application\chrome.exe"}){
                var app=Path.Combine(root,rel);
                if(!File.Exists(app))continue;
                Process.Start(app,"--app=\""+uri+"\" --window-size=460,900");
                return;
            }
        }
        Process.Start(uri);
    }
}
