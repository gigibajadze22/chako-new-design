import { Link } from 'react-router-dom';
import { Instagram, MapPin, Phone, Users, ShieldCheck, Truck, Zap, Edit3, X, Trash2, Save, Plus, ArrowDown, ArrowUp, Snowflake } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from "framer-motion";
import api from "../api/axiosConfig"; 

function Home() {
  const [isAdmin] = useState(
    localStorage.getItem("role") === "admin" && !!localStorage.getItem("token")
  );
  
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [draggedItem, setDraggedItem] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const [data, setData] = useState({
    phone: "+995 5xx xx xx xx",
    phoneLink: "tel:+995500000000",
    address: "თბილისი, საქართველო",
    instagramUrl: "https://www.instagram.com/cha_ko2025/",
    heroTitle: "შენი სტილი,",
    heroSubtitle: "შენი ჩანთა.",
    heroDescription: "აღმოაჩინე უმაღლესი ხარისხის ზურგჩანთები, რომლებიც შექმნილია კომფორტისთვის და გამძლეობისთვის.",
    isHoliday: false,
    heroImages: [], 
    features: [
      { id: 1, title: "ხარისხი", text: "თითოეული ჩანთა გადის მკაცრ კონტროლს გამძლეობასა და ხარისხზე.", icon: ShieldCheck },
      { id: 2, title: "მიწოდება", text: "სწრაფი და საიმედო მიწოდება მთელი საქართველოს მასშტაბით.", icon: Truck },
      { id: 3, title: "ჩვენს შესახებ", text: "ჩვენ ვქმნით აქსესუარებს მათთვის, ვინც აფასებს გამორჩეულ სტილს.", icon: Users }
    ]
  });

  const getHeaders = () => ({
    headers: { 
      Authorization: `Bearer ${localStorage.getItem("token")}`,
      "Content-Type": "application/json"
    }
  });

  useEffect(() => {
    if (data.heroImages && data.heroImages.length > 0) {
      const timer = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % data.heroImages.length);
      }, 4000);
      return () => clearInterval(timer);
    }
  }, [data.heroImages]);

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    const newImageUrls = [];
    for (const file of files) {
      const formData = new FormData();
      formData.append("image", file);
      try {
        const res = await api.post("/products/upload-image", formData, { 
          headers: { 
            Authorization: `Bearer ${localStorage.getItem("token")}`,
            "Content-Type": "multipart/form-data" 
          } 
        });
        newImageUrls.push(res.data.imageUrl);
      } catch (err) { console.error("ფოტოს ატვირთვა ვერ მოხერხდა", err); }
    }
    setData(prev => ({ ...prev, heroImages: [...(prev.heroImages || []), ...newImageUrls] }));
  };

  const removeImage = (indexToRemove) => {
    setData(prev => ({
      ...prev,
      heroImages: prev.heroImages.filter((_, index) => index !== indexToRemove)
    }));
    if (currentIndex >= indexToRemove && currentIndex > 0) setCurrentIndex(prev => prev - 1);
  };

  const addNewFeature = () => {
    const newFeature = { id: Date.now(), title: "ახალი სათაური", text: "აქ ჩაწერე ახალი ინფორმაცია...", icon: Plus };
    setData(prev => ({...prev, features: [...(prev.features || []), newFeature]}));
  };

  const onDragStart = (e, index) => { setDraggedItem(data.features[index]); e.dataTransfer.effectAllowed = "move"; };
  const onDragOver = (index) => {
    const draggedOverItem = data.features[index];
    if (draggedItem === draggedOverItem) return;
    let items = data.features.filter(item => item !== draggedItem);
    items.splice(index, 0, draggedItem);
    setData(prev => ({...prev, features: items}));
  };

  const moveFeature = (index, direction) => {
    const newFeatures = [...data.features];
    const target = direction === "up" ? index - 1 : index + 1;
    if (target >= 0 && target < newFeatures.length) {
      [newFeatures[index], newFeatures[target]] = [newFeatures[target], newFeatures[index]];
      setData(prev => ({...prev, features: newFeatures}));
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get("/products/settings/home");
        if (res.data) setData(res.data);
      } catch (err) { console.error("მონაცემების ჩატვირთვა ვერ მოხერხდა"); }
    };
    fetchData();
  }, []);

  const handleSave = async () => {
    setLoading(true);
    try {
      await api.put("/products/settings/home", { data }, getHeaders());
      setIsEditing(false);
      alert("წარმატებით შეინახა!");
    } catch (err) { 
      if (err.response?.status === 401) {
        alert("სესია ამოიწურა, გთხოვთ თავიდან შეხვიდეთ.");
        localStorage.clear();
        window.location.href = "/login";
      } else {
        alert("შეცდომა შენახვისას");
      }
    }
    finally { setLoading(false); }
  };

  const scrollToAbout = () => { document.getElementById('about').scrollIntoView({ behavior: 'smooth' }); };
  const scrollToFooter = () => { document.getElementById('contact').scrollIntoView({ behavior: 'smooth' }); };
  const scrollToTop = () => { window.scrollTo({ top: 0, behavior: 'smooth' }); };

  return (
    <div className={`min-h-screen ${data.isHoliday ? 'bg-red-50' : 'bg-white'} relative overflow-hidden font-sans transition-colors duration-700`}>
      
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className={`absolute top-0 -left-20 w-[800px] h-[800px] ${data.isHoliday ? 'bg-red-200' : 'bg-blue-200'} rounded-full mix-blend-multiply filter blur-[120px] opacity-60 animate-blob`} />
        <div className={`absolute top-[20%] -right-20 w-[800px] h-[800px] ${data.isHoliday ? 'bg-green-200' : 'bg-purple-200'} rounded-full mix-blend-multiply filter blur-[120px] opacity-60 animate-blob animation-delay-4000`} />
        <div className="absolute bottom-[-10%] left-[20%] w-[700px] h-[700px] bg-pink-200 rounded-full mix-blend-multiply filter blur-[120px] opacity-50 animate-blob animation-delay-8000" />
      </div>
      
      {isAdmin && (
        <div className="fixed bottom-8 right-8 z-[100] flex gap-2">
            <button onClick={() => setData(prev => ({...prev, isHoliday: !prev.isHoliday}))} className={`p-4 rounded-full shadow-2xl hover:scale-110 transition-all duration-300 ${data.isHoliday ? 'bg-red-600' : 'bg-gray-800'} text-white`}>
                <Snowflake size={24}/>
            </button>
            <button onClick={() => setIsEditing(!isEditing)} className={`p-4 rounded-full shadow-2xl hover:scale-110 transition-all duration-300 ${isEditing ? 'bg-orange-500' : 'bg-indigo-600'} text-white`}>
                {isEditing ? <X size={24}/> : <Edit3 size={24}/>}
            </button>
            <button 
                onClick={handleSave} 
                className={`p-4 rounded-full shadow-2xl hover:scale-110 transition-all duration-300 bg-green-600 text-white`}
            >
                {loading ? "..." : <Save size={24}/>}
            </button>
        </div>
      )}
      
      <section className="relative px-8 pt-20 pb-10 flex flex-col items-center justify-center text-center z-10 min-h-[85vh]">
        <div className="animate-fade-in-up flex flex-col md:flex-row-reverse items-center justify-center gap-10 max-w-6xl w-full">
            <div className="w-full md:w-1/2 h-[350px] relative overflow-hidden rounded-3xl shadow-2xl max-w-sm border-4 border-gray-100">
                {isEditing && (
                    <div className="absolute top-2 left-2 z-20 flex gap-2">
                        <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" id="upload" />
                        <label htmlFor="upload" className="cursor-pointer p-2 bg-white/80 rounded-lg"><Plus size={16}/></label>
                        <button onClick={() => removeImage(currentIndex)} className="p-2 bg-red-500 text-white rounded-lg"><Trash2 size={16}/></button>
                    </div>
                )}
                <AnimatePresence mode='wait'>
                  {data.heroImages?.length > 0 ? (
                    <motion.img
                      key={data.heroImages[currentIndex]}
                      src={data.heroImages[currentIndex]}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.8 }}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-400">ფოტო არ არის</div>
                  )}
                </AnimatePresence>
            </div>

            <div className="text-center md:text-left flex-1 relative">
                <h1 className="text-6xl md:text-8xl font-black mb-6 tracking-tight text-gray-900 leading-[1.1]">
                  {isEditing ? (
                    <input className="w-full text-center md:text-left bg-transparent border-b" value={data.heroTitle} onChange={(e) => setData(prev => ({...prev, heroTitle: e.target.value}))} />
                  ) : (
                    <span className="relative">
                      {data.isHoliday && (
                        <>
                          <motion.span 
                            animate={{ rotate: [0, -10, 10, -10, 0], y: [0, -5, 0] }}
                            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                            className="absolute -top-12 -left-4 text-6xl origin-bottom inline-block"
                          >
                            🎅
                          </motion.span>
                          <motion.span 
                            animate={{ rotate: [0, 10, -10, 10, 0], y: [0, -5, 0] }}
                            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                            className="absolute -top-12 right-0 text-6xl origin-bottom inline-block"
                          >
                            🎅
                          </motion.span>
                        </>
                      )}
                      {data.heroTitle}
                    </span>
                  )} <br /> 
                  <span className={`${data.isHoliday ? 'text-red-600' : 'text-blue-600'}`}>
                    {isEditing ? <input className="w-full text-center md:text-left bg-transparent border-b" value={data.heroSubtitle} onChange={(e) => setData(prev => ({...prev, heroSubtitle: e.target.value}))} /> : data.heroSubtitle}
                  </span>
                </h1>
                <p className="text-lg md:text-xl text-gray-500 mb-10 font-medium">
                  {isEditing ? <textarea className="w-full text-center md:text-left bg-transparent border-b" value={data.heroDescription} onChange={(e) => setData(prev => ({...prev, heroDescription: e.target.value}))} /> : data.heroDescription}
                </p>
                <Link to="/products" className={`inline-block ${data.isHoliday ? 'bg-red-600' : 'bg-black'} text-white px-12 py-5 rounded-full font-bold hover:opacity-90 transition-all duration-300 hover:scale-110 shadow-2xl`}>
                  ნახე კოლექცია
                </Link>
            </div>
        </div>
        <button onClick={scrollToAbout} className={`group animate-bounce p-4 rounded-full bg-white/80 backdrop-blur-sm ${data.isHoliday ? 'text-red-600' : 'text-blue-600'} shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-110 border border-gray-100 mt-20`}>
          <ArrowDown size={32} className="group-hover:translate-y-1 transition-transform"/>
        </button>
      </section>

      <section id="about" className="relative px-8 py-24 bg-white/30 backdrop-blur-xl border-t border-gray-100 z-10">
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-12 text-center">
            {(data.features || []).map((item, idx) => (
                <div key={item.id} draggable={isEditing} onDragStart={(e) => onDragStart(e, idx)} onDragOver={() => onDragOver(idx)} className="relative flex flex-col items-center group p-4 border border-dashed border-gray-200 rounded-2xl cursor-move">
                    {isEditing && (
                        <div className="absolute top-2 right-2 flex gap-1">
                            <button onClick={() => moveFeature(idx, 'up')} className="text-gray-500 hover:text-black"><ArrowUp size={16}/></button>
                            <button onClick={() => moveFeature(idx, 'down')} className="text-gray-500 hover:text-black"><ArrowDown size={16}/></button>
                            <button onClick={() => setData(prev => ({...prev, features: prev.features.filter((_, i) => i !== idx)}))} className="text-red-500"><Trash2 size={16}/></button>
                        </div>
                    )}
                    <div className={`w-16 h-16 bg-white shadow-lg ${data.isHoliday ? 'text-red-600' : 'text-blue-600'} rounded-2xl flex items-center justify-center mb-6`}><ShieldCheck size={32}/></div>
                    <h3 className="text-xl font-black mb-3">{isEditing ? <input className="text-center bg-transparent border-b w-full" value={item.title} onChange={(e) => { const f = [...data.features]; f[idx].title = e.target.value; setData(prev => ({...prev, features: f})); }} /> : item.title}</h3>
                    <p className="text-gray-600 text-sm">{isEditing ? <textarea className="text-center bg-transparent border-b w-full" value={item.text} onChange={(e) => { const f = [...data.features]; f[idx].text = e.target.value; setData(prev => ({...prev, features: f})); }} /> : item.text}</p>
                </div>
            ))}
             {isEditing && (
                <div className="flex flex-col items-center justify-center">
                    <button onClick={addNewFeature} className="border-4 border-dashed border-gray-300 rounded-3xl p-8 text-gray-400 hover:border-blue-500 hover:text-blue-500 transition-all duration-300 hover:scale-105">
                        <Plus size={40}/>
                    </button>
                </div>
             )}
        </div>
        <div className="flex justify-center mt-20">
            <button onClick={scrollToFooter} className={`group animate-bounce p-4 rounded-full bg-white/80 backdrop-blur-sm ${data.isHoliday ? 'text-red-600' : 'text-blue-600'} shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-110 border border-gray-100`}>
                <ArrowDown size={32} className="group-hover:translate-y-1 transition-transform"/>
            </button>
        </div>
      </section>

      <footer id="contact" className="px-8 py-20 bg-white border-t border-gray-100 relative z-10">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-start gap-12">
            <div>
                <h2 className="text-4xl font-black mb-4 italic tracking-tighter">ჩაკო</h2>
                <a href={data.instagramUrl} target="_blank" className={`inline-flex items-center gap-2 p-3 ${data.isHoliday ? 'bg-red-600' : 'bg-black'} text-white rounded-xl hover:opacity-90 transition-all duration-300 shadow-lg`}>
                    <Instagram size={16}/> Instagram
                </a>
            </div>
            <div className="grid grid-cols-2 gap-12">
                <div>
                    <h4 className="font-black mb-6 text-gray-800 uppercase text-[10px] tracking-widest">კონტაქტი</h4>
                    <input className="block bg-transparent border-b mb-2 font-bold text-gray-900" value={data.phone} onChange={e => setData(prev => ({...prev, phone: e.target.value}))} disabled={!isEditing} />
                    <input className="block bg-transparent border-b font-bold text-gray-900" value={data.address} onChange={e => setData(prev => ({...prev, address: e.target.value}))} disabled={!isEditing} />
                </div>
                <div>
                    <h4 className="font-black mb-6 text-gray-800 uppercase text-[10px] tracking-widest">ნავიგაცია</h4>
                    <Link to="/products" className="block hover:text-blue-600 font-bold text-gray-700 transition-colors">კოლექცია</Link>
                    <Link to="/about" className="block hover:text-blue-600 font-bold text-gray-700 transition-colors mt-2">ჩვენს შესახებ</Link>
                </div>
            </div>
        </div>
        <div className="text-center mt-10">
            <button onClick={scrollToTop} className="p-3 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors">
                <ArrowUp size={24} />
            </button>
        </div>
      </footer>
    </div>
  );
}

export default Home;