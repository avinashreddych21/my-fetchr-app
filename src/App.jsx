import React, { useState, useEffect } from 'react';
import { 
  User, Package, MapPin, Truck, LogOut, PlusCircle, Navigation,
  UserCheck, ChevronLeft, Camera, Info, Search, Bell, CheckCircle2,
  CreditCard, Banknote, ArrowLeft, Loader2, Mail, Edit3, Save
} from 'lucide-react';

// --- CONSTANTS ---
const BLOCKS = ["JC Bose Block", "X-Lab", "Homi J Bhabha Block", "V Block", "SR Block", "CV Raman Block"];
const GIRLS_HOSTELS = ["Krishna", "Godavari", "Kaveri", "Narmada", "Ganga A (17–26)"];
const BOYS_HOSTELS = ["Ganga A", "Ganga B", "Vedavathi"];
const ALL_LOCATIONS = [...BLOCKS, ...GIRLS_HOSTELS, ...BOYS_HOSTELS];
const ORDER_STATUS_STEPS = ["Order Placed", "Picked", "On the Way", "Delivered"];

const COLORS = {
  primary: "#0B1F3A",
  secondary: "#132F57",
  accent: "#F97316",
  softNavy: "rgba(11, 31, 58, 0.1)"
};

const HEADER_GRADIENT = "linear-gradient(135deg, #0B1F3A, #132F57)";

// --- UTILS ---
const storage = {
  get: (key) => JSON.parse(localStorage.getItem(key) || '[]'),
  set: (key, val) => localStorage.setItem(key, JSON.stringify(val)),
  currentUser: () => JSON.parse(localStorage.getItem('fetchr_active_user') || 'null'),
  setCurrentUser: (user) => localStorage.setItem('fetchr_active_user', JSON.stringify(user))
};

// --- COMPONENTS ---
const Card = ({ children, className = "" }) => (
  <div className={`bg-white rounded-2xl shadow-sm border transition-all duration-300 hover:scale-[1.01] hover:shadow-md ${className}`} style={{ borderColor: COLORS.softNavy }}>
    {children}
  </div>
);

const Button = ({ children, onClick, variant = "primary", className = "", disabled = false, type = "button" }) => {
  const variants = {
    primary: `text-white shadow-lg shadow-navy-900/10`,
    secondary: `bg-orange-50 text-[#F97316] hover:bg-orange-100`,
    outline: `border-2 border-[#0B1F3A] text-[#0B1F3A] hover:bg-gray-50`,
    danger: "bg-red-50 text-red-600 hover:bg-red-100",
    ghost: "text-[#0B1F3A] hover:bg-gray-50"
  };
  const baseStyle = variant === 'primary' ? { backgroundColor: COLORS.primary } : {};
  return (
    <button type={type} disabled={disabled} onClick={onClick} style={baseStyle} className={`px-4 py-3 rounded-xl font-semibold transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-2 hover:bg-[#F97316] hover:text-white ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
};

const Input = ({ label, type = "text", value, onChange, placeholder, options, isTextArea = false }) => (
  <div className="mb-4">
    {label && <label className="block text-sm font-bold text-gray-700 mb-1.5 ml-1">{label}</label>}
    <div className="relative">
      {options ? (
        <select value={value} onChange={(e) => onChange(e.target.value)} className="w-full px-4 py-3.5 rounded-xl border focus:ring-2 focus:ring-[#F97316] focus:border-transparent outline-none appearance-none bg-white text-gray-800" style={{ borderColor: COLORS.softNavy }}>
          <option value="">Select {label}</option>
          {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
      ) : isTextArea ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={3} className="w-full px-4 py-3.5 rounded-xl border focus:ring-2 focus:ring-[#F97316] focus:border-transparent outline-none resize-none text-gray-800" style={{ borderColor: COLORS.softNavy }} />
      ) : (
        <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="w-full px-4 py-3.5 rounded-xl border focus:ring-2 focus:ring-[#F97316] focus:border-transparent outline-none text-gray-800" style={{ borderColor: COLORS.softNavy }} />
      )}
    </div>
  </div>
);

export default function App() {
  const [view, setView] = useState('auth'); 
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [partners, setPartners] = useState([]);
  const [message, setMessage] = useState(null);
  const [authInput, setAuthInput] = useState('');
  const [authPass, setAuthPass] = useState('');
  const [signupStep, setSignupStep] = useState('form'); 
  const [regData, setRegData] = useState({ name: '', regNo: '', email: '', phone: '', gender: 'Male', password: '' });
  const [generatedOtp, setGeneratedOtp] = useState(null);
  const [otpInput, setOtpInput] = useState('');
  const [orderForm, setOrderForm] = useState({ pickup: '', pickupDesc: '', delivery: '', deliveryDesc: '', itemName: '', itemDesc: '' });
  const [paymentMethod, setPaymentMethod] = useState(''); 
  const [isPaying, setIsPaying] = useState(false);
  const [profileData, setProfileData] = useState({ name: '', regNo: '', phone: '', email: '' });
  const [trackingOrder, setTrackingOrder] = useState(null);
  const [trackStep, setTrackStep] = useState(0);

  // LOGO FALLBACK STATE
  const [logoSrc, setLogoSrc] = useState('/logo-full.jpeg');

  useEffect(() => {
    const active = storage.currentUser();
    if (active) {
      setUser(active);
      setProfileData({ name: active.name, regNo: active.regNo, phone: active.phone, email: active.email });
      setView('dashboard');
    }
    setOrders(storage.get('fetchr_orders'));
    const currentPartners = storage.get('fetchr_partners');
    if (currentPartners.length === 0) {
      const seedPartners = [
        { name: 'Rahul (Male)', regNo: 'AP11111111111', gender: 'Male', rating: 4.8, isPartner: true },
        { name: 'Ananya (Female)', regNo: 'AP22222222222', gender: 'Female', rating: 4.9, isPartner: true }
      ];
      storage.set('fetchr_partners', seedPartners);
      setPartners(seedPartners);
    } else {
      setPartners(currentPartners);
    }
  }, []);

  useEffect(() => {
    let timer;
    if (view === 'tracking' && trackStep < 3) {
      timer = setTimeout(() => setTrackStep(prev => prev + 1), 3000);
    }
    return () => clearTimeout(timer);
  }, [view, trackStep]);

  const showAlert = (text) => {
    setMessage(text);
    setTimeout(() => setMessage(null), 3000);
  };

  const handleLogin = () => {
    const users = storage.get('fetchr_users');
    const found = users.find(u => (u.regNo === authInput || u.email === authInput || u.phone === authInput) && u.password === authPass);
    if (found) {
      storage.setCurrentUser(found);
      setUser(found);
      setProfileData({ name: found.name, regNo: found.regNo, phone: found.phone, email: found.email });
      setView('dashboard');
    } else {
      showAlert("Invalid credentials.");
    }
  };

  const startSignup = () => {
    if (!regData.name || !regData.regNo || !regData.password || !regData.phone) return showAlert("Fill all fields");
    const regRegex = /^AP\d{11}$/;
    if (!regRegex.test(regData.regNo)) return showAlert("Reg No must be 'AP' followed by 11 digits");
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(otp);
    setSignupStep('otp');
    alert(`[SIMULATION] Your Fetchr OTP is: ${otp}`);
  };

  const verifyOtpAndSignup = () => {
    if (otpInput === generatedOtp) {
      const users = storage.get('fetchr_users');
      users.push(regData);
      storage.set('fetchr_users', users);
      storage.setCurrentUser(regData);
      setUser(regData);
      setProfileData({ name: regData.name, regNo: regData.regNo, phone: regData.phone, email: regData.email });
      setView('dashboard');
      showAlert("Account created!");
    } else {
      showAlert("Incorrect OTP.");
    }
  };

  const handleUpdateProfile = () => {
    const users = storage.get('fetchr_users');
    const updatedUsers = users.map(u => u.regNo === user.regNo ? { ...u, ...profileData } : u);
    storage.set('fetchr_users', updatedUsers);
    const updatedUser = { ...user, ...profileData };
    storage.setCurrentUser(updatedUser);
    setUser(updatedUser);
    showAlert("Profile updated!");
    setView('dashboard');
  };

  const handleCreateOrder = () => {
    if (!orderForm.pickup || !orderForm.delivery || !orderForm.itemName) return showAlert("Fill details");
    setView('payment');
  };

  const confirmOrder = async () => {
    if (!paymentMethod) return showAlert("Select payment");
    if (paymentMethod === 'paynow') {
      setIsPaying(true);
      await new Promise(r => setTimeout(r, 2000));
      setIsPaying(false);
    }
    const isGirlsHostel = GIRLS_HOSTELS.includes(orderForm.delivery);
    const requiredGender = isGirlsHostel ? "Female" : "Male";
    const availablePartners = partners.filter(p => p.gender === requiredGender);
    if (availablePartners.length === 0) return showAlert(`No ${requiredGender} partners available.`);
    const randomPartner = availablePartners[Math.floor(Math.random() * availablePartners.length)];
    const newOrder = {
      id: Date.now(),
      userId: user.regNo,
      userName: user.name,
      ...orderForm,
      paymentMethod,
      status: ORDER_STATUS_STEPS[0],
      timestamp: new Date().toLocaleString(),
      partner: randomPartner
    };
    const updatedOrders = [...orders, newOrder];
    storage.set('fetchr_orders', updatedOrders);
    setOrders(updatedOrders);
    setTrackingOrder(newOrder);
    setTrackStep(0);
    setView('tracking');
    setOrderForm({ pickup: '', pickupDesc: '', delivery: '', deliveryDesc: '', itemName: '', itemDesc: '' });
  };

  const handleLogout = () => {
    localStorage.removeItem('fetchr_active_user');
    setUser(null);
    setView('auth');
  };

  // --- RENDERS ---
  const renderAuth = () => (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-8">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center justify-center mb-10">
          <div className="w-24 h-24 mb-4 overflow-hidden rounded-3xl shadow-xl">
             <img src="/logo-icon.png" alt="Logo Icon" className="w-full h-full object-cover" />
          </div>
          <h1 className="text-3xl font-black tracking-tight" style={{ color: COLORS.primary }}>Fetchr</h1>
          <p className="text-gray-400 text-sm mt-1">Professional Campus Logistics</p>
        </div>
        <div className="space-y-4">
          <Input placeholder="Reg No / Email / Phone" value={authInput} onChange={setAuthInput} />
          <Input type="password" placeholder="Password" value={authPass} onChange={setAuthPass} />
          <Button className="w-full mt-2" onClick={handleLogin}>Log In</Button>
          <div className="pt-4 text-center">
            <p className="text-gray-500 text-sm">New? <button onClick={() => { setView('signup'); setSignupStep('form'); }} className="font-bold ml-1.5" style={{ color: COLORS.accent }}>Get started</button></p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderSignup = () => (
    <div className="min-h-screen bg-white flex flex-col p-8">
      <div className="w-full max-w-md mx-auto">
        <button onClick={() => setView('auth')} className="mb-6 flex items-center gap-2 font-bold" style={{ color: COLORS.primary }}><ArrowLeft size={20} /> Back</button>
        <h2 className="text-3xl font-black text-gray-900">{signupStep === 'form' ? "Join Fetchr" : "Verify OTP"}</h2>
        {signupStep === 'form' ? (
          <div className="space-y-1 mt-4">
            <Input label="Full Name" placeholder="John Doe" value={regData.name} onChange={(v) => setRegData({...regData, name: v})} />
            <Input label="Reg No" placeholder="APXXXXXXXXXXX" value={regData.regNo} onChange={(v) => setRegData({...regData, regNo: v})} />
            <div className="grid grid-cols-2 gap-4">
               <Input label="Gender" options={["Male", "Female"]} value={regData.gender} onChange={(v) => setRegData({...regData, gender: v})} />
               <Input label="Phone" placeholder="10-digit" value={regData.phone} onChange={(v) => setRegData({...regData, phone: v})} />
            </div>
            <Input label="Email" placeholder="user@university.edu" value={regData.email} onChange={(v) => setRegData({...regData, email: v})} />
            <Input label="Password" type="password" placeholder="Create password" value={regData.password} onChange={(v) => setRegData({...regData, password: v})} />
            <Button className="w-full mt-8" onClick={startSignup}>Sign Up</Button>
          </div>
        ) : (
          <div className="space-y-6 mt-4">
            <Input label="OTP Code" placeholder="Enter 6-digit code" value={otpInput} onChange={setOtpInput} />
            <Button className="w-full" onClick={verifyOtpAndSignup}>Verify & Complete</Button>
          </div>
        )}
      </div>
    </div>
  );

  const renderDashboard = () => {
    const isPartner = partners.some(p => p.regNo === user.regNo);
    const myOrders = orders.filter(o => o.userId === user.regNo);
    return (
      <div className="min-h-screen bg-gray-50 pb-28 px-4">
        <div className="max-w-6xl mx-auto pt-4">
          <div className="p-8 rounded-[2rem] shadow-2xl text-white relative overflow-hidden" style={{ background: HEADER_GRADIENT }}>
            <div className="flex justify-between items-center mb-10 relative z-10">
              <div className="h-10 bg-white rounded-lg p-1 px-4 flex items-center shadow-md">
                 {/* UPDATED LOGO WITH FALLBACK */}
                 <img 
                    src={logoSrc} 
                    alt="Fetchr Logo" 
                    className="h-full object-contain" 
                    onError={() => setLogoSrc('/logo-icon.png')} 
                 />
              </div>
              <div className="flex gap-3">
                <button onClick={() => setView('profile')} className="bg-white/20 p-2.5 rounded-xl"><User size={20} /></button>
                <button onClick={handleLogout} className="bg-white/20 p-2.5 rounded-xl"><LogOut size={20} /></button>
              </div>
            </div>
            <div className="relative z-10">
              <p className="opacity-80 text-xs font-bold uppercase mb-1">Authenticated Account</p>
              <h2 className="text-3xl font-black flex items-center gap-3">{user.name} <UserCheck size={24} className="text-orange-400" /></h2>
              <p className="text-sm opacity-60 mt-1">{user.regNo}</p>
            </div>
          </div>
        </div>
        <div className="max-w-6xl mx-auto mt-10">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-black text-gray-900 text-2xl">Your Orders</h3>
            <button onClick={() => setView('create-order')} className="text-white p-3 px-6 rounded-2xl flex items-center font-bold text-sm" style={{ backgroundColor: COLORS.primary }}>
              <PlusCircle size={18} className="mr-2 text-orange-400" /> New Request
            </button>
          </div>
          {myOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 opacity-40 bg-white rounded-3xl border-2 border-dashed">
              <Package size={80} className="mb-4" />
              <p className="text-lg font-bold">No orders yet</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {myOrders.slice().reverse().map(order => (
                <Card key={order.id} className="p-0 overflow-hidden">
                  <div className="p-6 flex justify-between items-start">
                    <div className="flex items-center">
                      <div className="bg-gray-50 p-3 rounded-2xl mr-4"><Truck size={24} style={{ color: COLORS.accent }} /></div>
                      <div>
                        <p className="font-bold text-gray-900">{order.itemName}</p>
                        <p className="text-xs text-gray-400">{order.timestamp}</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-black px-3 py-1.5 rounded-full bg-gray-100 uppercase">{order.status}</span>
                  </div>
                  <div className="px-6 pb-6">
                     <p className="text-sm mb-4 font-bold flex items-center"><MapPin size={14} className="mr-2 text-orange-400" /> To: {order.delivery}</p>
                     <Button variant="outline" className="w-full text-xs" onClick={() => { setTrackingOrder(order); setTrackStep(3); setView('tracking'); }}>Track Details</Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  // ... (rest of the render functions remain same)

  const renderProfile = () => (
    <div className="min-h-screen bg-white flex flex-col pb-8">
      <div className="max-w-3xl mx-auto w-full">
        <div className="p-6 flex items-center border-b">
          <button onClick={() => setView('dashboard')} className="p-2 mr-4 flex items-center gap-2 font-bold" style={{ color: COLORS.primary }}><ArrowLeft size={20} /> Back</button>
          <h2 className="text-2xl font-black">My Profile</h2>
        </div>
        <div className="p-8 space-y-8">
          <div className="flex flex-col items-center">
             <div className="w-24 h-24 rounded-full flex items-center justify-center text-white mb-4" style={{ background: HEADER_GRADIENT }}><User size={40} /></div>
             <h3 className="text-2xl font-black">{user.name}</h3>
             <p className="text-gray-400 font-bold">{user.regNo}</p>
          </div>
          <Card className="p-6 space-y-6">
            <Input label="Full Name" value={profileData.name} onChange={(v) => setProfileData({...profileData, name: v})} />
            <Input label="Reg No" value={profileData.regNo} onChange={(v) => setProfileData({...profileData, regNo: v})} />
            <Input label="Phone" value={profileData.phone} onChange={(v) => setProfileData({...profileData, phone: v})} />
            <Input label="Email" value={profileData.email} onChange={(v) => setProfileData({...profileData, email: v})} />
            <Button className="w-full mt-4 flex items-center justify-center gap-2 py-4" onClick={handleUpdateProfile}><Save size={20} /> Save Changes</Button>
          </Card>
        </div>
      </div>
    </div>
  );

  const renderCreateOrder = () => (
    <div className="min-h-screen bg-white flex flex-col pb-8">
      <div className="max-w-3xl mx-auto w-full">
        <div className="p-6 flex items-center border-b">
          <button onClick={() => setView('dashboard')} className="p-2 mr-4 flex items-center gap-2 font-bold" style={{ color: COLORS.primary }}><ArrowLeft size={20} /> Back</button>
          <h2 className="text-2xl font-black">New Request</h2>
        </div>
        <div className="p-8 space-y-8">
          <Input label="Pickup" options={ALL_LOCATIONS} value={orderForm.pickup} onChange={(v) => setOrderForm({...orderForm, pickup: v})} />
          <Input label="Delivery" options={ALL_LOCATIONS} value={orderForm.delivery} onChange={(v) => setOrderForm({...orderForm, delivery: v})} />
          <Input label="Item Name" placeholder="What are we moving?" value={orderForm.itemName} onChange={(v) => setOrderForm({...orderForm, itemName: v})} />
          <Input label="Notes" isTextArea={true} value={orderForm.itemDesc} onChange={(v) => setOrderForm({...orderForm, itemDesc: v})} />
          <Button className="w-full py-5 text-xl" onClick={handleCreateOrder}>Continue to Payment</Button>
        </div>
      </div>
    </div>
  );

  const renderPayment = () => (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center p-8">
       <div className="w-full max-w-xl">
          <button onClick={() => setView('create-order')} className="mb-8 flex items-center gap-2 font-bold" style={{ color: COLORS.primary }}><ArrowLeft size={20} /> Back</button>
          <h2 className="text-3xl font-black mb-2">Select Payment</h2>
          <div className="space-y-4 mb-10">
             <div onClick={() => setPaymentMethod('cod')} className={`p-6 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between ${paymentMethod === 'cod' ? 'border-orange-500 bg-orange-50' : 'bg-white'}`}>
                <div className="flex items-center gap-4"><Banknote /><p className="font-bold text-lg">Cash on Delivery</p></div>
                {paymentMethod === 'cod' && <div className="w-3 h-3 bg-orange-600 rounded-full" />}
             </div>
             <div onClick={() => setPaymentMethod('paynow')} className={`p-6 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between ${paymentMethod === 'paynow' ? 'border-orange-500 bg-orange-50' : 'bg-white'}`}>
                <div className="flex items-center gap-4"><CreditCard /><p className="font-bold text-lg">Pay Now</p></div>
                {paymentMethod === 'paynow' && <div className="w-3 h-3 bg-orange-600 rounded-full" />}
             </div>
          </div>
          <Button className="w-full py-5 text-xl" disabled={isPaying} onClick={confirmOrder}>{isPaying ? <Loader2 className="animate-spin" /> : "Place Order"}</Button>
       </div>
    </div>
  );

  const renderTracking = () => (
    <div className="min-h-screen bg-white flex flex-col p-8 items-center">
       <div className="w-full max-w-2xl">
          <button onClick={() => setView('dashboard')} className="p-2 mb-10 flex items-center gap-2 font-bold" style={{ color: COLORS.primary }}><ArrowLeft size={20} /> Back</button>
          <div className="flex flex-col items-center mb-12">
             <div className="w-20 h-20 text-white rounded-3xl flex items-center justify-center mb-4 shadow-xl" style={{ background: HEADER_GRADIENT }}><Truck size={40} /></div>
             <h2 className="text-2xl font-black">Tracking Delivery</h2>
             <p className="text-gray-500">{trackingOrder?.itemName}</p>
          </div>
          <div className="relative pl-8 space-y-12">
             <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-gray-100"></div>
             {ORDER_STATUS_STEPS.map((status, index) => (
               <div key={status} className="relative flex items-center gap-6">
                  <div className={`absolute -left-[27px] w-5 h-5 rounded-full border-4 border-white shadow-sm z-10 ${index <= trackStep ? 'bg-[#0B1F3A]' : 'bg-gray-200'}`}></div>
                  <div><p className={`font-black uppercase text-xs ${index === trackStep ? 'text-orange-500' : 'text-gray-500'}`}>{status}</p></div>
               </div>
             ))}
          </div>
          {trackStep === 3 && <Button className="mt-12 w-full" onClick={() => setView('dashboard')}>Return Home</Button>}
       </div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto min-h-screen font-sans bg-gray-50 relative">
      {message && <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[300] bg-gray-900 text-white px-8 py-4 rounded-2xl shadow-2xl font-bold">{message}</div>}
      {view === 'auth' && renderAuth()}
      {view === 'signup' && renderSignup()}
      {view === 'dashboard' && renderDashboard()}
      {view === 'create-order' && renderCreateOrder()}
      {view === 'payment' && renderPayment()}
      {view === 'tracking' && renderTracking()}
      {view === 'profile' && renderProfile()}
    </div>
  );
}