import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { gsap } from "gsap";
import Lenis from "lenis";
import { QRCodeSVG } from "qrcode.react";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  Activity, AlertTriangle, ArrowDownToLine, ArrowLeftRight, BarChart3, Bell, Box,
  CalendarDays, Check, CheckCircle2, ChevronDown, ClipboardList, Computer, Cpu,
  Download, FileSpreadsheet, FileText, HardDrive, Laptop, LayoutDashboard, LogOut,
  Menu, Monitor, Plus, QrCode, Search, Settings, ShieldCheck, Trash2, Wrench, X
} from "lucide-react";

const seed = [
  {id:"LAB-PC-001",name:"Komputer Praktik 01",category:"Komputer Desktop",brand:"Lenovo",model:"ThinkCentre M720",serial:"PC-LNV-001",cpu:"Intel Core i5-8400",ram:"8 GB",storage:"256 GB SSD",os:"Windows 10 Pro",location:"Meja 01",condition:"Baik",status:"Tersedia",notes:"Unit praktik siswa"},
  {id:"LAB-PC-002",name:"Komputer Praktik 02",category:"Komputer Desktop",brand:"HP",model:"ProDesk 400 G5",serial:"PC-HP-002",cpu:"Intel Core i5-8500",ram:"8 GB",storage:"256 GB SSD",os:"Windows 10 Pro",location:"Meja 02",condition:"Baik",status:"Tersedia",notes:""},
  {id:"LAB-PC-003",name:"Komputer Praktik 03",category:"Komputer Desktop",brand:"Acer",model:"Veriton X",serial:"PC-AC-003",cpu:"Intel Core i3-8100",ram:"8 GB",storage:"1 TB HDD",os:"Windows 10 Pro",location:"Meja 03",condition:"Perlu Perbaikan",status:"Perlu Perbaikan",notes:"Port USB depan bermasalah"},
  {id:"LAB-MON-001",name:"Monitor Praktik 01",category:"Monitor",brand:"LG",model:"22MK400",serial:"MON-LG-001",cpu:"-",ram:"-",storage:"-",os:"-",location:"Meja 01",condition:"Baik",status:"Tersedia",notes:""},
  {id:"LAB-SW-001",name:"Switch Jaringan 24 Port",category:"Jaringan",brand:"TP-Link",model:"TL-SG1024",serial:"SW-TP-001",cpu:"-",ram:"-",storage:"-",os:"-",location:"Rak Jaringan",condition:"Baik",status:"Tersedia",notes:""},
  {id:"LAB-UPS-001",name:"UPS Server",category:"Kelistrikan",brand:"ICA",model:"CT-1082B",serial:"UPS-ICA-001",cpu:"-",ram:"-",storage:"-",os:"-",location:"Meja Server",condition:"Baik",status:"Tersedia",notes:""}
];
const read = (key, fallback) => { try { const v=JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const nav = [
  ["Dashboard",LayoutDashboard],["Inventaris",Monitor],["Peminjaman",ArrowLeftRight],
  ["Kerusakan",AlertTriangle],["Pemeliharaan",Wrench],["Laporan",BarChart3]
];
const blankAsset = {id:"",name:"",category:"Komputer Desktop",brand:"",model:"",serial:"",cpu:"",ram:"",storage:"",os:"",location:"",condition:"Baik",status:"Tersedia",notes:""};
const today = () => new Date().toISOString().slice(0,10);

export default function App(){
  const [user,setUser]=useState(()=>read("lt_user",null));
  const [page,setPage]=useState("Dashboard");
  const [assets,setAssets]=useState(()=>read("lt_assets",seed));
  const [loans,setLoans]=useState(()=>read("lt_loans",[]));
  const [reports,setReports]=useState(()=>read("lt_reports",[]));
  const [maintenance,setMaintenance]=useState(()=>read("lt_maintenance",[]));
  const [query,setQuery]=useState("");
  const [modal,setModal]=useState("");
  const [selected,setSelected]=useState(null);
  const [toast,setToast]=useState("");
  const [assetForm,setAssetForm]=useState(blankAsset);
  const [loanForm,setLoanForm]=useState({assetId:"",borrower:"",className:"",date:today(),due:"",purpose:""});
  const [reportForm,setReportForm]=useState({assetId:"",reporter:"",date:today(),description:""});
  const [maintForm,setMaintForm]=useState({assetId:"",date:today(),technician:"",type:"Pemeriksaan",cost:"",notes:""});
  const [mobileOpen,setMobileOpen]=useState(false);
  const isLaboran=user?.role==="Laboran";

  useEffect(()=>{save("lt_assets",assets)},[assets]);
  useEffect(()=>{save("lt_loans",loans)},[loans]);
  useEffect(()=>{save("lt_reports",reports)},[reports]);
  useEffect(()=>{save("lt_maintenance",maintenance)},[maintenance]);
  useEffect(()=>{if(user)save("lt_user",user);else localStorage.removeItem("lt_user")},[user]);
  useEffect(()=>{const lenis=new Lenis({duration:1.05,smoothWheel:true});let raf;const tick=t=>{lenis.raf(t);raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick);return()=>{cancelAnimationFrame(raf);lenis.destroy()}},[]);
  useEffect(()=>{if(user){gsap.fromTo(".welcome-anim",{y:14,opacity:0},{y:0,opacity:1,duration:.65,stagger:.07,ease:"power2.out"})}},[user,page]);
  useEffect(()=>{if(toast){const t=setTimeout(()=>setToast(""),2600);return()=>clearTimeout(t)}},[toast]);

  const available=assets.filter(a=>a.status==="Tersedia").length;
  const borrowed=assets.filter(a=>a.status==="Dipinjam").length;
  const damaged=assets.filter(a=>a.condition!=="Baik").length;
  const filtered=useMemo(()=>assets.filter(a=>[a.id,a.name,a.brand,a.model,a.location,a.category].join(" ").toLowerCase().includes(query.toLowerCase())),[assets,query]);
  const updateAsset=(id,patch)=>setAssets(old=>old.map(a=>a.id===id?{...a,...patch}:a));
  const nextCode=()=>{const n=assets.filter(a=>a.id.startsWith("LAB-PC-")).length+1;return `LAB-PC-${String(n).padStart(3,"0")}`};
  const openAsset=(asset=null)=>{setSelected(asset);setAssetForm(asset?{...asset}:{...blankAsset,id:nextCode()});setModal("asset")};
  const submitAsset=e=>{e.preventDefault();if(!assetForm.id||!assetForm.name)return;if(selected)setAssets(old=>old.map(a=>a.id===selected.id?assetForm:a));else setAssets(old=>[assetForm,...old]);setModal("");setToast("Data inventaris berhasil disimpan")};
  const submitLoan=e=>{e.preventDefault();if(!loanForm.assetId||!loanForm.borrower)return;const item={...loanForm,id:Date.now(),status:"Menunggu Persetujuan"};setLoans(old=>[item,...old]);setModal("");setLoanForm({assetId:"",borrower:"",className:"",date:today(),due:"",purpose:""});setToast("Pengajuan peminjaman dicatat")};
  const approveLoan=(loan,approve)=>{setLoans(old=>old.map(l=>l.id===loan.id?{...l,status:approve?"Disetujui":"Ditolak"}:l));if(approve)updateAsset(loan.assetId,{status:"Dipinjam"});setToast(approve?"Peminjaman disetujui":"Peminjaman ditolak")};
  const returnLoan=loan=>{setLoans(old=>old.map(l=>l.id===loan.id?{...l,status:"Dikembalikan",returnDate:today()}:l));updateAsset(loan.assetId,{status:"Tersedia"});setToast("Pengembalian berhasil dicatat")};
  const submitReport=e=>{e.preventDefault();const r={...reportForm,id:Date.now(),status:"Baru"};setReports(old=>[r,...old]);updateAsset(r.assetId,{condition:"Rusak",status:"Rusak"});setModal("");setToast("Laporan kerusakan berhasil dibuat")};
  const submitMaintenance=e=>{e.preventDefault();setMaintenance(old=>[{...maintForm,id:Date.now()},...old]);setModal("");setToast("Riwayat pemeliharaan disimpan")};
  const exportExcel=()=>{const wb=XLSX.utils.book_new();const ws=XLSX.utils.json_to_sheet(assets);XLSX.utils.book_append_sheet(wb,ws,"Inventaris");XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(loans),"Peminjaman");XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(reports),"Kerusakan");XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(maintenance),"Pemeliharaan");XLSX.writeFile(wb,"Laporan-LABTRACK-Komputer.xlsx");setToast("File Excel berhasil diunduh")};
  const exportPdf=()=>{const doc=new jsPDF();doc.setFontSize(18);doc.text("LAPORAN INVENTARIS LABORATORIUM KOMPUTER",14,18);doc.setFontSize(10);doc.text(`Tanggal cetak: ${today()} | Total perangkat: ${assets.length}`,14,26);autoTable(doc,{startY:32,head:[["Kode","Nama Perangkat","Kategori","Lokasi","Kondisi","Status"]],body:assets.map(a=>[a.id,a.name,a.category,a.location,a.condition,a.status]),styles:{fontSize:8}});doc.save("Laporan-Inventaris-LABTRACK.pdf");setToast("File PDF berhasil diunduh")};

  if(!user)return <Login onLogin={u=>{setUser(u);setToast("Selamat datang di LABTRACK")}}/>;
  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen?"open":""}`}>
      <div className="brand"><div className="brand-mark"><Computer size={22}/></div><div><b>LABTRACK</b><small>COMPUTER LAB SYSTEM</small></div><button className="mobile-close" onClick={()=>setMobileOpen(false)}><X/></button></div>
      <div className="side-label">MENU UTAMA</div>
      {nav.map(([label,Icon])=><button key={label} className={`nav-item ${page===label?"active":""}`} onClick={()=>{setPage(label);setMobileOpen(false)}}><Icon size={18}/><span>{label}</span>{label==="Kerusakan"&&reports.filter(r=>r.status!=="Selesai").length>0&&<i className="nav-count">{reports.filter(r=>r.status!=="Selesai").length}</i>}</button>)}
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><ShieldCheck size={18}/></div><b>Data laboratorium</b><p>Kelola perangkat, peminjaman, dan perawatan dalam satu tempat.</p></div><button className="nav-item" onClick={()=>{setUser(null);setPage("Dashboard")}}><LogOut size={18}/>Keluar</button></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><button className="hamburger" onClick={()=>setMobileOpen(!mobileOpen)}><Menu/></button><div className="breadcrumb">LABTRACK <span>/</span> <b>{page}</b></div><div className="top-right"><span className="live-dot"/> <span className="online-text">Sistem lokal aktif</span><div className="avatar">{user.name.slice(0,1).toUpperCase()}</div><div className="user-meta"><b>{user.name}</b><small>{user.role}</small></div></div></header>
      <div className="content">
        <div className="page-heading welcome-anim"><div><div className="eyebrow">LABORATORIUM KOMPUTER</div><h1>{page}</h1><p>Kelola aset dan aktivitas laboratorium komputer dengan lebih teratur.</p></div>{page==="Inventaris"&&isLaboran&&<button className="primary-btn" onClick={()=>openAsset()}><Plus size={17}/>Tambah Perangkat</button>}</div>
        {page==="Dashboard"&&<Dashboard assets={assets} available={available} borrowed={borrowed} damaged={damaged} loans={loans} reports={reports} onNavigate={setPage}/>}
        {page==="Inventaris"&&<Inventory assets={filtered} query={query} setQuery={setQuery} onAdd={()=>openAsset()} onEdit={openAsset} onQR={a=>{setSelected(a);setModal("qr")}} isLaboran={isLaboran}/>}
        {page==="Peminjaman"&&<Loans loans={loans} assets={assets} isLaboran={isLaboran} onNew={()=>setModal("loan")} onApprove={l=>approveLoan(l,true)} onReject={l=>approveLoan(l,false)} onReturn={returnLoan}/>}
        {page==="Kerusakan"&&<Reports reports={reports} assets={assets} isLaboran={isLaboran} onNew={()=>setModal("report")} onStatus={(r,s)=>{setReports(old=>old.map(x=>x.id===r.id?{...x,status:s}:x));if(s==="Selesai"){updateAsset(r.assetId,{condition:"Baik",status:"Tersedia"})}setToast("Status laporan diperbarui")}}/>}
        {page==="Pemeliharaan"&&<Maintenance data={maintenance} assets={assets} onNew={()=>setModal("maintenance")}/>}
        {page==="Laporan"&&<div className="report-panel"><div className="panel-head"><div><h3>Ekspor laporan</h3><p>Unduh rekap data inventaris dan aktivitas laboratorium.</p></div></div><div className="export-grid"><div className="export-card"><div className="export-icon green"><FileSpreadsheet/></div><h3>Laporan Excel</h3><p>Berisi beberapa lembar: inventaris, peminjaman, kerusakan, dan pemeliharaan.</p><button className="outline-btn" onClick={exportExcel}><Download size={16}/>Unduh Excel</button></div><div className="export-card"><div className="export-icon red"><FileText/></div><h3>Laporan PDF</h3><p>Rekap inventaris perangkat beserta kondisi, lokasi, dan status terkini.</p><button className="outline-btn" onClick={exportPdf}><Download size={16}/>Unduh PDF</button></div></div><div className="mini-stats"><span>Total perangkat <b>{assets.length}</b></span><span>Pengajuan <b>{loans.length}</b></span><span>Laporan kerusakan <b>{reports.length}</b></span><span>Riwayat servis <b>{maintenance.length}</b></span></div></div>}
      </div>
    </main>
    <AnimatePresence>{modal&&<Modal title={modalTitle(modal,selected)} onClose={()=>setModal("")}>
      {modal==="asset"&&<form onSubmit={submitAsset} className="form-grid">
        <Field label="Kode inventaris"><input value={assetForm.id} onChange={e=>setAssetForm({...assetForm,id:e.target.value})} required/></Field>
        <Field label="Nama perangkat"><input value={assetForm.name} onChange={e=>setAssetForm({...assetForm,name:e.target.value})} required placeholder="Contoh: Komputer Praktik 04"/></Field>
        <Field label="Kategori"><select value={assetForm.category} onChange={e=>setAssetForm({...assetForm,category:e.target.value})}>{["Komputer Desktop","Laptop","Monitor","Keyboard/Mouse","Printer","Jaringan","Kelistrikan","Lainnya"].map(x=><option>{x}</option>)}</select></Field>
        <Field label="Merek"><input value={assetForm.brand} onChange={e=>setAssetForm({...assetForm,brand:e.target.value})}/></Field>
        <Field label="Model / tipe"><input value={assetForm.model} onChange={e=>setAssetForm({...assetForm,model:e.target.value})}/></Field>
        <Field label="Nomor seri"><input value={assetForm.serial} onChange={e=>setAssetForm({...assetForm,serial:e.target.value})}/></Field>
        <Field label="Processor"><input value={assetForm.cpu} onChange={e=>setAssetForm({...assetForm,cpu:e.target.value})}/></Field>
        <Field label="RAM"><input value={assetForm.ram} onChange={e=>setAssetForm({...assetForm,ram:e.target.value})}/></Field>
        <Field label="Penyimpanan"><input value={assetForm.storage} onChange={e=>setAssetForm({...assetForm,storage:e.target.value})}/></Field>
        <Field label="Sistem operasi"><input value={assetForm.os} onChange={e=>setAssetForm({...assetForm,os:e.target.value})}/></Field>
        <Field label="Lokasi / meja"><input value={assetForm.location} onChange={e=>setAssetForm({...assetForm,location:e.target.value})}/></Field>
        <Field label="Kondisi"><select value={assetForm.condition} onChange={e=>setAssetForm({...assetForm,condition:e.target.value,status:e.target.value==="Baik"?"Tersedia":"Perlu Perbaikan"})}>{["Baik","Perlu Perbaikan","Rusak"].map(x=><option>{x}</option>)}</select></Field>
        <Field label="Catatan" wide><textarea value={assetForm.notes} onChange={e=>setAssetForm({...assetForm,notes:e.target.value})}/></Field>
        <div className="form-actions"><button type="button" className="outline-btn" onClick={()=>setModal("")}>Batal</button><button className="primary-btn"><Check size={16}/>Simpan perangkat</button></div>
      </form>}
      {modal==="loan"&&<form onSubmit={submitLoan} className="form-grid">
        <Field label="Perangkat"><select required value={loanForm.assetId} onChange={e=>setLoanForm({...loanForm,assetId:e.target.value})}><option value="">Pilih perangkat tersedia</option>{assets.filter(a=>a.status==="Tersedia").map(a=><option value={a.id}>{a.id} — {a.name}</option>)}</select></Field>
        <Field label="Nama peminjam"><input required value={loanForm.borrower} onChange={e=>setLoanForm({...loanForm,borrower:e.target.value})}/></Field>
        <Field label="Kelas / unit"><input value={loanForm.className} onChange={e=>setLoanForm({...loanForm,className:e.target.value})}/></Field>
        <Field label="Tanggal pinjam"><input type="date" value={loanForm.date} onChange={e=>setLoanForm({...loanForm,date:e.target.value})}/></Field>
        <Field label="Rencana kembali"><input type="date" value={loanForm.due} onChange={e=>setLoanForm({...loanForm,due:e.target.value})}/></Field>
        <Field label="Keperluan" wide><textarea value={loanForm.purpose} onChange={e=>setLoanForm({...loanForm,purpose:e.target.value})}/></Field>
        <div className="form-actions"><button type="button" className="outline-btn" onClick={()=>setModal("")}>Batal</button><button className="primary-btn">Ajukan peminjaman</button></div>
      </form>}
      {modal==="report"&&<form onSubmit={submitReport} className="form-grid">
        <Field label="Perangkat"><select required value={reportForm.assetId} onChange={e=>setReportForm({...reportForm,assetId:e.target.value})}><option value="">Pilih perangkat</option>{assets.map(a=><option value={a.id}>{a.id} — {a.name}</option>)}</select></Field>
        <Field label="Pelapor"><input required value={reportForm.reporter} onChange={e=>setReportForm({...reportForm,reporter:e.target.value})}/></Field>
        <Field label="Tanggal"><input type="date" value={reportForm.date} onChange={e=>setReportForm({...reportForm,date:e.target.value})}/></Field>
        <Field label="Deskripsi kerusakan" wide><textarea required value={reportForm.description} onChange={e=>setReportForm({...reportForm,description:e.target.value})} placeholder="Jelaskan gejala atau kerusakan perangkat..."/></Field>
        <div className="form-actions"><button type="button" className="outline-btn" onClick={()=>setModal("")}>Batal</button><button className="primary-btn">Kirim laporan</button></div>
      </form>}
      {modal==="maintenance"&&<form onSubmit={submitMaintenance} className="form-grid">
        <Field label="Perangkat"><select required value={maintForm.assetId} onChange={e=>setMaintForm({...maintForm,assetId:e.target.value})}><option value="">Pilih perangkat</option>{assets.map(a=><option value={a.id}>{a.id} — {a.name}</option>)}</select></Field>
        <Field label="Tanggal servis"><input type="date" value={maintForm.date} onChange={e=>setMaintForm({...maintForm,date:e.target.value})}/></Field>
        <Field label="Teknisi / petugas"><input value={maintForm.technician} onChange={e=>setMaintForm({...maintForm,technician:e.target.value})}/></Field>
        <Field label="Jenis perawatan"><select value={maintForm.type} onChange={e=>setMaintForm({...maintForm,type:e.target.value})}>{["Pemeriksaan","Pembersihan","Perbaikan","Penggantian komponen","Instalasi ulang"].map(x=><option>{x}</option>)}</select></Field>
        <Field label="Biaya (Rp)"><input type="number" min="0" value={maintForm.cost} onChange={e=>setMaintForm({...maintForm,cost:e.target.value})}/></Field>
        <Field label="Catatan servis" wide><textarea value={maintForm.notes} onChange={e=>setMaintForm({...maintForm,notes:e.target.value})}/></Field>
        <div className="form-actions"><button type="button" className="outline-btn" onClick={()=>setModal("")}>Batal</button><button className="primary-btn">Simpan pemeliharaan</button></div>
      </form>}
      {modal==="qr"&&selected&&<div className="qr-view"><div className="qr-paper"><QRCodeSVG value={`${window.location.origin}/?asset=${encodeURIComponent(selected.id)}`} size={190} level="H"/><b>{selected.id}</b><span>{selected.name}</span></div><p>Pindai QR untuk mengenali perangkat. QR ini berisi tautan lokal LABTRACK dan identitas kode inventaris.</p><button className="primary-btn" onClick={()=>window.print()}><Download size={16}/>Cetak QR</button></div>}
    </Modal>}</AnimatePresence>
    <AnimatePresence>{toast&&<motion.div className="toast" initial={{opacity:0,y:15}} animate={{opacity:1,y:0}} exit={{opacity:0,y:15}}><CheckCircle2 size={18}/>{toast}</motion.div>}</AnimatePresence>
  </div>;
}

function Login({onLogin}){const [email,setEmail]=useState("laboran@sekolah.sch.id");const [password,setPassword]=useState("");const [show,setShow]=useState(false);return <div className="login-screen"><div className="login-visual"><div className="login-orb orb-a"/><div className="login-orb orb-b"/><div className="login-brand"><div className="brand-mark large"><Computer size={28}/></div><div><b>LABTRACK</b><small>COMPUTER LAB SYSTEM</small></div></div><div className="login-copy"><div className="eyebrow light">SMART LABORATORY MANAGEMENT</div><h1>Kelola laboratorium komputer dengan lebih <em>cerdas.</em></h1><p>Pusat kendali inventaris, peminjaman, pelaporan kerusakan, dan pemeliharaan perangkat dalam satu sistem.</p><div className="login-points"><span><CheckCircle2/> Inventaris terdata</span><span><CheckCircle2/> Peminjaman terverifikasi</span><span><CheckCircle2/> Riwayat perawatan</span></div></div><div className="login-foot">© 2026 LABTRACK · COMPUTER LABORATORY</div></div><div className="login-form-wrap"><form className="login-card" onSubmit={e=>{e.preventDefault();const role=email.toLowerCase().includes("siswa")?"Siswa":"Laboran";onLogin({name:role==="Siswa"?"Siswa Laboratorium":"Admin Laboratorium",email,role})}}><div className="mobile-login-brand"><div className="brand-mark"><Computer/></div><b>LABTRACK</b></div><div className="eyebrow">SELAMAT DATANG</div><h2>Masuk ke akun Anda</h2><p className="muted">Gunakan akun demo untuk mengakses sistem inventaris.</p><label>Email</label><div className="input-icon"><span>✉</span><input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></div><label>Password</label><div className="input-icon"><span>⌑</span><input type={show?"text":"password"} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Masukkan password" required/><button type="button" onClick={()=>setShow(!show)}>{show?"Sembunyikan":"Lihat"}</button></div><button className="primary-btn login-submit">Masuk Dashboard <span>→</span></button><div className="demo-note"><ShieldCheck size={16}/><span>Demo: laboran@sekolah.sch.id atau siswa@sekolah.sch.id</span></div><div className="security-note">Prototipe lokal · Data tersimpan pada browser perangkat ini.</div></form></div></div>}
function Dashboard({assets,available,borrowed,damaged,loans,reports,onNavigate}){const cards=[["Total Perangkat",assets.length,Monitor,"#eaf1ff"],["Tersedia",available,CheckCircle2,"#e9f8f0"],["Sedang Dipinjam",borrowed,ArrowLeftRight,"#fff5e7"],["Perlu Perhatian",damaged,AlertTriangle,"#fff0ee"]];return <><div className="stats-grid">{cards.map(([label,val,Icon,bg])=><div className="stat-card welcome-anim"><div className="stat-top"><span>{label}</span><div className="stat-icon" style={{background:bg}}><Icon size={19}/></div></div><strong>{val}</strong><small>Data perangkat saat ini</small></div>)}</div><div className="dashboard-grid"><div className="panel"><div className="panel-head"><div><h3>Status inventaris</h3><p>Ringkasan kondisi perangkat laboratorium</p></div><button className="text-btn" onClick={()=>onNavigate("Inventaris")}>Lihat inventaris →</button></div><div className="status-bars">{[["Baik",assets.filter(a=>a.condition==="Baik").length,"#2baf78"],["Perlu Perbaikan",assets.filter(a=>a.condition==="Perlu Perbaikan").length,"#e8a23b"],["Rusak",assets.filter(a=>a.condition==="Rusak").length,"#e36c63"]].map(([l,n,c])=><div className="bar-row"><div><span>{l}</span><b>{n}</b></div><div className="bar-track"><i style={{width:`${assets.length?n/assets.length*100:0}%`,background:c}}/></div></div>)}</div></div><div className="panel quick-panel"><div className="panel-head"><div><h3>Akses cepat</h3><p>Kelola aktivitas laboratorium</p></div></div><button onClick={()=>onNavigate("Inventaris")}><Monitor/>Data inventaris <span>→</span></button><button onClick={()=>onNavigate("Peminjaman")}><ArrowLeftRight/>Peminjaman <span>→</span></button><button onClick={()=>onNavigate("Kerusakan")}><AlertTriangle/>Laporan kerusakan <span>→</span></button><button onClick={()=>onNavigate("Pemeliharaan")}><Wrench/>Pemeliharaan <span>→</span></button></div></div><div className="panel recent-panel"><div className="panel-head"><div><h3>Aktivitas terbaru</h3><p>Pengajuan dan laporan yang tercatat</p></div></div>{loans.length===0&&reports.length===0?<div className="empty-state"><Activity size={26}/><b>Belum ada aktivitas</b><span>Aktivitas peminjaman dan kerusakan akan muncul di sini.</span></div>:<div className="activity-list">{[...loans.map(x=>({...x,kind:"Peminjaman"})),...reports.map(x=>({...x,kind:"Kerusakan"}))].slice(0,5).map(x=><div className="activity-row"><div className="activity-dot"/><div><b>{x.kind}: {x.assetId}</b><small>{x.borrower||x.reporter} · {x.date}</small></div><span className="pill">{x.status}</span></div>)}</div>}</div></>}
function Inventory({assets,query,setQuery,onAdd,onEdit,onQR,isLaboran}){return <div className="panel"><div className="toolbar"><div className="search-box"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Cari kode, nama, merek, atau lokasi..."/></div><span className="result-count">{assets.length} perangkat</span></div><div className="table-wrap"><table><thead><tr><th>KODE / PERANGKAT</th><th>SPESIFIKASI</th><th>LOKASI</th><th>KONDISI</th><th>STATUS</th><th>AKSI</th></tr></thead><tbody>{assets.map(a=><tr key={a.id}><td><div className="asset-cell"><div className="asset-thumb"><Monitor size={18}/></div><div><b>{a.id}</b><small>{a.name}</small></div></div></td><td><b>{a.brand} {a.model}</b><small>{a.cpu} · {a.ram} · {a.storage}</small></td><td>{a.location||"-"}</td><td><Status value={a.condition}/></td><td><Status value={a.status}/></td><td><div className="action-group"><button title="QR Code" onClick={()=>onQR(a)}><QrCode size={16}/></button>{isLaboran&&<button title="Edit" onClick={()=>onEdit(a)}><Settings size={16}/></button>}</div></td></tr>)}</tbody></table>{assets.length===0&&<div className="empty-state">Tidak ada perangkat yang cocok.</div>}</div></div>}
function Loans({loans,assets,isLaboran,onNew,onApprove,onReject,onReturn}){return <div className="panel"><div className="panel-head"><div><h3>Pengajuan peminjaman</h3><p>Verifikasi peminjaman perangkat laboratorium.</p></div><button className="primary-btn" onClick={onNew}><Plus size={16}/>Ajukan peminjaman</button></div><div className="table-wrap"><table><thead><tr><th>PEMINJAM</th><th>PERANGKAT</th><th>TANGGAL</th><th>KEPERLUAN</th><th>STATUS</th><th>AKSI</th></tr></thead><tbody>{loans.map(l=><tr><td><b>{l.borrower}</b><small>{l.className}</small></td><td><b>{l.assetId}</b><small>{assets.find(a=>a.id===l.assetId)?.name}</small></td><td>{l.date}<small>Kembali: {l.due||"-"}</small></td><td>{l.purpose||"-"}</td><td><Status value={l.status}/></td><td><div className="action-group">{isLaboran&&l.status==="Menunggu Persetujuan"&&<><button className="approve" title="Setujui" onClick={()=>onApprove(l)}><Check size={16}/></button><button className="reject" title="Tolak" onClick={()=>onReject(l)}><X size={16}/></button></>}{isLaboran&&l.status==="Disetujui"&&<button title="Catat pengembalian" onClick={()=>onReturn(l)}><CheckCircle2 size={16}/></button>}</div></td></tr>)}</tbody></table>{loans.length===0&&<div className="empty-state"><ArrowLeftRight size={26}/><b>Belum ada peminjaman</b><span>Pengajuan peminjaman akan ditampilkan di sini.</span></div>}</div></div>}
function Reports({reports,assets,isLaboran,onNew,onStatus}){return <div className="panel"><div className="panel-head"><div><h3>Laporan kerusakan perangkat</h3><p>Catat gangguan dan pantau tindak lanjutnya.</p></div><button className="primary-btn" onClick={onNew}><Plus size={16}/>Buat laporan</button></div><div className="table-wrap"><table><thead><tr><th>PERANGKAT</th><th>PELAPOR</th><th>TANGGAL</th><th>DESKRIPSI</th><th>STATUS</th><th>TINDAKAN</th></tr></thead><tbody>{reports.map(r=><tr><td><b>{r.assetId}</b><small>{assets.find(a=>a.id===r.assetId)?.name}</small></td><td>{r.reporter}</td><td>{r.date}</td><td>{r.description}</td><td><Status value={r.status}/></td><td>{isLaboran&&r.status!=="Selesai"&&<select className="small-select" value={r.status} onChange={e=>onStatus(r,e.target.value)}><option>Baru</option><option>Diproses</option><option>Selesai</option></select>}</td></tr>)}</tbody></table>{reports.length===0&&<div className="empty-state"><AlertTriangle size={26}/><b>Belum ada laporan kerusakan</b><span>Gunakan tombol Buat laporan untuk mencatat perangkat bermasalah.</span></div>}</div></div>}
function Maintenance({data,assets,onNew}){return <div className="panel"><div className="panel-head"><div><h3>Riwayat pemeliharaan & servis</h3><p>Dokumentasikan pemeriksaan, pembersihan, dan perbaikan perangkat.</p></div><button className="primary-btn" onClick={onNew}><Plus size={16}/>Tambah riwayat</button></div><div className="table-wrap"><table><thead><tr><th>TANGGAL</th><th>PERANGKAT</th><th>JENIS</th><th>TEKNISI</th><th>BIAYA</th><th>CATATAN</th></tr></thead><tbody>{data.map(m=><tr><td>{m.date}</td><td><b>{m.assetId}</b><small>{assets.find(a=>a.id===m.assetId)?.name}</small></td><td>{m.type}</td><td>{m.technician||"-"}</td><td>{m.cost?`Rp ${Number(m.cost).toLocaleString("id-ID")}`:"-"}</td><td>{m.notes||"-"}</td></tr>)}</tbody></table>{data.length===0&&<div className="empty-state"><Wrench size={26}/><b>Belum ada riwayat servis</b><span>Tambahkan aktivitas pemeliharaan untuk mulai membuat riwayat.</span></div>}</div></div>}
function Status({value}){let cls=value==="Baik"||value==="Tersedia"||value==="Disetujui"||value==="Dikembalikan"||value==="Selesai"?"good":value==="Rusak"||value==="Ditolak"?"bad":value==="Dipinjam"||value==="Diproses"?"warn":"neutral";return <span className={`status ${cls}`}>{value}</span>}
function Field({label,children,wide}){return <label className={`field ${wide?"wide":""}`}><span>{label}</span>{children}</label>}
function Modal({title,onClose,children}){return <motion.div className="modal-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onMouseDown={e=>e.target===e.currentTarget&&onClose()}><motion.div className="modal" initial={{y:22,opacity:0,scale:.98}} animate={{y:0,opacity:1,scale:1}} exit={{y:15,opacity:0}}><div className="modal-head"><h3>{title}</h3><button onClick={onClose}><X/></button></div>{children}</motion.div></motion.div>}
function modalTitle(m,s){return m==="asset"?(s?"Edit perangkat":"Tambah perangkat"):m==="loan"?"Pengajuan peminjaman":m==="report"?"Laporan kerusakan":m==="maintenance"?"Tambah pemeliharaan":"QR Code inventaris"}
