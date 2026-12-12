using System;
using System.Diagnostics;
using System.IO;
using System.Windows.Forms;
using System.Reflection;

internal static class NikhilJyoti {
    [STAThread]
    private static void Main() {
        try {
            string folder = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "NikhilJyoti", "Research");
            Directory.CreateDirectory(folder);
            string file = Path.Combine(folder, "NikhilJyoti-2.html");
            using (Stream source = Assembly.GetExecutingAssembly().GetManifestResourceStream("offline")) {
                using (FileStream output = File.Create(file)) source.CopyTo(output);
            }
            foreach (string browser in new [] { @"Microsoft\Edge\Application\msedge.exe", @"Google\Chrome\Application\chrome.exe" }) {
                foreach (string root in new [] { "ProgramFiles(x86)", "ProgramW6432", "ProgramFiles", "LOCALAPPDATA" }) {
                    string dir = Environment.GetEnvironmentVariable(root);
                    if (String.IsNullOrEmpty(dir)) continue;
                    string exe = Path.Combine(dir, browser);
                    if (!File.Exists(exe)) continue;
                    Process.Start(exe, "--app=\"" + new Uri(file).AbsoluteUri + "\"");
                    return;
                }
            }
            Process.Start(file);
        } catch (Exception error) {
            MessageBox.Show(error.Message, "Nikhil Jyoti", MessageBoxButtons.OK, MessageBoxIcon.Error);
        }
    }
}
