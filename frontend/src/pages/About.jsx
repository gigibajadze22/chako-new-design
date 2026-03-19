import { useState, useEffect } from "react";
import api from "../api/axiosConfig";
import PageWrapper from "../components/PageWrapper";
import { FaTrash, FaCloudUploadAlt, FaPlus, FaExpand, FaArrowUp, FaArrowDown } from "react-icons/fa";

function About() {
  const [info, setInfo] = useState({ title: "", mainDescription: "", sections: [] });
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const isAdmin = localStorage.getItem("role") === "admin";

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const res = await api.get("/products/settings/about_page");
      if (res.data) {
        const updatedSections = (res.data.sections || []).map(s => ({
          ...s,
          images: s.images || [],
          imageSize: s.imageSize || 100,
          layoutOrder: s.layoutOrder || ["subtitle", "images", "text"] 
        }));
        setInfo({ ...res.data, sections: updatedSections });
      }
    } catch (err) { console.error(err); }
  };

  // ელემენტების ადგილების გაცვლა (UP/DOWN)
  const moveElement = (sectionIndex, elementIndex, direction) => {
    const newSections = [...info.sections];
    const order = [...newSections[sectionIndex].layoutOrder];
    const targetIndex = direction === "up" ? elementIndex - 1 : elementIndex + 1;

    if (targetIndex >= 0 && targetIndex < order.length) {
      [order[elementIndex], order[targetIndex]] = [order[targetIndex], order[elementIndex]];
      newSections[sectionIndex].layoutOrder = order;
      setInfo({ ...info, sections: newSections });
    }
  };

  const handleMultipleUpload = async (e, sectionIndex) => {
    const files = Array.from(e.target.files);
    for (const file of files) {
      const formData = new FormData();
      formData.append("image", file);
      try {
        const res = await api.post("/products/upload-image", formData, {
          headers: { "Content-Type": "multipart/form-data" }
        });
        const newSections = [...info.sections];
        newSections[sectionIndex].images.push(res.data.imageUrl);
        setInfo({ ...info, sections: newSections });
      } catch (err) { console.error("ატვირთვა ვერ მოხერხდა", err); }
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await api.put("/products/settings/about_page", { data: info });
      setIsEditing(false);
      alert("წარმატებით შეინახა!");
    } catch (err) { alert("შეცდომა შენახვისას"); }
    finally { setLoading(false); }
  };

  return (
    <PageWrapper>
      <div className="max-w-6xl mx-auto py-20 px-6">
        
        {isAdmin && (
          <div className="flex justify-end mb-12">
            <button onClick={() => isEditing ? handleSave() : setIsEditing(true)} 
              className={`px-10 py-3 rounded-full font-black text-white transition-all shadow-xl active:scale-95 ${
                isEditing ? "bg-green-600 shadow-green-100" : "bg-black"
              }`}>
              {loading ? "შენახვა..." : isEditing ? "შენახვა" : "რედაქტირება"}
            </button>
          </div>
        )}

        {/* მთავარი სათაური */}
        <div className="mb-24 text-center">
          {isEditing ? (
            <input 
              className="w-full text-7xl font-black text-center border-b-4 border-black outline-none bg-transparent italic uppercase tracking-tighter"
              value={info.title} 
              onChange={e => setInfo({...info, title: e.target.value})} 
              placeholder="მთავარი სათაური"
            />
          ) : (
            <h1 className="text-8xl font-black italic uppercase tracking-tighter mb-4">{info.title}</h1>
          )}
        </div>

        {/* სექციები */}
        <div className="flex flex-col gap-32">
          {info.sections.map((section, sIdx) => (
            <div key={sIdx} className="flex flex-col items-center relative border-b border-gray-100 pb-24 last:border-none">
              
              {/* ელემენტების რენდერინგი layoutOrder-ის მიხედვით */}
              {section.layoutOrder.map((elementName, eIdx) => (
                <div key={elementName} className="w-full flex flex-col items-center group/element relative">
                  
                  {/* გადაადგილების კონტროლი (მხოლოდ რედაქტირებისას) */}
                  {isEditing && (
                    <div className="absolute -left-12 top-1/2 -translate-y-1/2 flex flex-col gap-2 opacity-0 group-hover/element:opacity-100 transition-opacity">
                      <button onClick={() => moveElement(sIdx, eIdx, "up")} className="p-2 bg-gray-100 rounded-full hover:bg-black hover:text-white"><FaArrowUp size={12}/></button>
                      <button onClick={() => moveElement(sIdx, eIdx, "down")} className="p-2 bg-gray-100 rounded-full hover:bg-black hover:text-white"><FaArrowDown size={12}/></button>
                    </div>
                  )}

                  {/* 1. ქვესათაური */}
                  {elementName === "subtitle" && (
                    <div className="w-full text-center mb-8">
                      {isEditing ? (
                        <input 
                          className="text-5xl font-black text-center border-b-2 border-gray-200 outline-none uppercase italic bg-transparent"
                          value={section.subtitle} 
                          onChange={e => {
                            const newSecs = [...info.sections]; 
                            newSecs[sIdx].subtitle = e.target.value; 
                            setInfo({...info, sections: newSecs});
                          }} 
                          placeholder="ქვესათაური" 
                        />
                      ) : (
                        section.subtitle && <h2 className="text-6xl font-black uppercase italic tracking-tighter">{section.subtitle}</h2>
                      )}
                    </div>
                  )}

                  {/* 2. ფოტოების გალერეა */}
                  {elementName === "images" && (
                    <div className="mb-12 transition-all duration-500" style={{ width: `${section.imageSize}%` }}>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {section.images?.map((img, imgIdx) => (
                          <div key={imgIdx} className="relative aspect-square group/img">
                            <img src={img} className="w-full h-full object-cover rounded-[2.5rem] shadow-xl" alt="" />
                            {isEditing && (
                              <button onClick={() => {
                                const newSecs = [...info.sections];
                                newSecs[sIdx].images = newSecs[sIdx].images.filter((_, i) => i !== imgIdx);
                                setInfo({...info, sections: newSecs});
                              }} className="absolute top-4 right-4 bg-red-500 text-white p-3 rounded-full shadow-lg opacity-0 group-hover/img:opacity-100 transition-opacity">
                                <FaTrash size={14} />
                              </button>
                            )}
                          </div>
                        ))}
                        {isEditing && (
                          <label className="aspect-square flex flex-col items-center justify-center cursor-pointer border-4 border-dashed border-gray-200 rounded-[2.5rem] hover:border-black hover:bg-white transition-all">
                            <FaCloudUploadAlt className="text-4xl text-gray-300 mb-2" />
                            <span className="text-[10px] font-black uppercase tracking-widest">ფოტოს დამატება</span>
                            <input type="file" multiple className="hidden" accept="image/*" onChange={(e) => handleMultipleUpload(e, sIdx)} />
                          </label>
                        )}
                      </div>
                      
                      {isEditing && section.images.length > 0 && (
                        <div className="mt-8 flex justify-center items-center gap-4 bg-gray-50 p-3 rounded-2xl w-max mx-auto border">
                          <FaExpand className="text-gray-400" />
                          <input type="range" min="30" max="100" value={section.imageSize} 
                            onChange={(e) => {
                              const newSecs = [...info.sections];
                              newSecs[sIdx].imageSize = e.target.value;
                              setInfo({...info, sections: newSecs});
                            }} className="accent-black w-32" />
                        </div>
                      )}
                    </div>
                  )}

                  {/* 3. ტექსტი */}
                  {elementName === "text" && (
                    <div className="max-w-3xl text-center mb-8">
                      {isEditing ? (
                        <textarea 
                          className="w-full text-xl text-gray-500 text-center outline-none bg-transparent border-none leading-relaxed"
                          value={section.text} 
                          onChange={e => {
                            const newSecs = [...info.sections]; 
                            newSecs[sIdx].text = e.target.value; 
                            setInfo({...info, sections: newSecs});
                          }} 
                          placeholder="შეიყვანეთ ტექსტი..." 
                          rows="4" 
                        />
                      ) : (
                        section.text && <p className="text-xl text-gray-500 leading-relaxed font-medium">{section.text}</p>
                      )}
                    </div>
                  )}
                </div>
              ))}

              {/* სექციის წაშლა */}
              {isEditing && (
                <button 
                  onClick={() => setInfo({...info, sections: info.sections.filter((_, i) => i !== sIdx)})}
                  className="mt-16 px-8 py-4 bg-red-50 text-red-500 rounded-2xl text-xs font-black uppercase tracking-[0.4em] hover:bg-red-500 hover:text-white transition-all duration-300"
                >
                  — წაშალე მთლიანი სექცია
                </button>
              )}
            </div>
          ))}

          {/* ახალი სექციის დამატება */}
          {isEditing && (
            <button 
              onClick={() => setInfo({...info, sections: [...info.sections, { subtitle: "", text: "", images: [], imageSize: 100, layoutOrder: ["subtitle", "images", "text"] }]})}
              className="py-20 border-2 border-dashed border-gray-200 rounded-[4rem] text-gray-400 font-black hover:text-black hover:border-black transition-all flex flex-col items-center gap-4 uppercase tracking-[0.5em] text-sm bg-gray-50/30"
            >
              <FaPlus className="text-2xl" /> ახალი სექციის დამატება
            </button>
          )}
        </div>
      </div>
    </PageWrapper>
  );
}

export default About;