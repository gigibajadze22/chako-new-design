import { useState, useEffect } from "react";
import api from "../api/axiosConfig";
import PageWrapper from "../components/PageWrapper";
import { FaPlus, FaTrash, FaLink } from "react-icons/fa"; // დააინსტალირე: npm install react-icons

function Contact() {
  const [info, setInfo] = useState({
    email: "",
    phone: "",
    address: "",
    links: [] // აქ შეინახება დინამიური ლინკები
  });
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  const isAdmin = localStorage.getItem("role") === "admin";

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await api.get("/products/settings/contact_page");
      if (res.data) {
        setInfo({
          email: res.data.email || "",
          phone: res.data.phone || "",
          address: res.data.address || "",
          links: res.data.links || [] 
        });
      }
    } catch (err) {
      console.error("ჩატვირთვის შეცდომა:", err);
    }
  };

  // ახალი ლინკის ველის დამატება
  const addLinkField = () => {
    setInfo({
      ...info,
      links: [...info.links, { platform: "", url: "" }]
    });
  };

  // ლინკის წაშლა
  const removeLinkField = (index) => {
    const newLinks = info.links.filter((_, i) => i !== index);
    setInfo({ ...info, links: newLinks });
  };

  // ლინკის მნიშვნელობის შეცვლა
  const handleLinkChange = (index, field, value) => {
    const newLinks = [...info.links];
    newLinks[index][field] = value;
    setInfo({ ...info, links: newLinks });
  };

  const handleSave = async () => {
    const token = localStorage.getItem("token");
    setLoading(true);
    try {
      await api.put("/products/settings/contact_page", 
        { data: info },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setIsEditing(false);
      alert("წარმატებით განახლდა!");
    } catch (err) {
      alert(err.response?.status === 401 ? "სესია ამოიწურა!" : "შეცდომაა.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageWrapper>
      <div className="max-w-3xl mx-auto px-8 py-20">
        <div className="flex justify-between items-center mb-12">
          <h1 className="text-4xl font-black italic uppercase">კონტაქტი</h1>
          {isAdmin && (
            <button
              onClick={() => (isEditing ? handleSave() : setIsEditing(true))}
              className={`px-6 py-2 rounded-full font-bold text-white transition-all ${
                isEditing ? "bg-green-600 shadow-lg" : "bg-black"
              }`}
            >
              {loading ? "..." : isEditing ? "შენახვა" : "რედაქტირება"}
            </button>
          )}
        </div>

        <div className="space-y-8">
          {/* ძირითადი ველები */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col">
              <label className="text-xs font-bold text-gray-400 mb-2 uppercase">Email</label>
              <input
                disabled={!isEditing}
                className={`p-3 border-b-2 outline-none transition-all ${isEditing ? "border-blue-500 bg-gray-50" : "border-transparent bg-transparent font-bold text-xl"}`}
                value={info.email || ""}
                onChange={(e) => setInfo({ ...info, email: e.target.value })}
              />
            </div>
            <div className="flex flex-col">
              <label className="text-xs font-bold text-gray-400 mb-2 uppercase">ტელეფონი</label>
              <input
                disabled={!isEditing}
                className={`p-3 border-b-2 outline-none transition-all ${isEditing ? "border-blue-500 bg-gray-50" : "border-transparent bg-transparent font-bold text-xl"}`}
                value={info.phone || ""}
                onChange={(e) => setInfo({ ...info, phone: e.target.value })}
              />
            </div>
          </div>

          <hr className="opacity-10" />

          {/* დინამიური ლინკების სექცია */}
          <div>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-sm font-black uppercase tracking-widest text-gray-500">სოციალური ბმულები და სხვა</h3>
              {isEditing && (
                <button onClick={addLinkField} className="flex items-center gap-2 text-xs bg-blue-50 text-blue-600 px-3 py-1 rounded-lg font-bold hover:bg-blue-100">
                  <FaPlus /> დამატება
                </button>
              )}
            </div>

            <div className="space-y-4">
              {info.links.map((link, index) => (
                <div key={index} className="flex items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-gray-50">
                  <div className="bg-gray-100 p-3 rounded-xl text-gray-500">
                    <FaLink />
                  </div>
                  
                  <div className="flex-1 grid grid-cols-2 gap-4">
                    <input
                      disabled={!isEditing}
                      placeholder="პლატფორმა (მაგ: FB)"
                      className="bg-transparent border-b outline-none font-bold"
                      value={link.platform || ""}
                      onChange={(e) => handleLinkChange(index, "platform", e.target.value)}
                    />
                    <input
                      disabled={!isEditing}
                      placeholder="ლინკი (URL)"
                      className="bg-transparent border-b outline-none text-blue-600"
                      value={link.url || ""}
                      onChange={(e) => handleLinkChange(index, "url", e.target.value)}
                    />
                  </div>

                  {isEditing && (
                    <button onClick={() => removeLinkField(index)} className="text-red-400 hover:text-red-600 p-2">
                      <FaTrash />
                    </button>
                  )}
                  {!isEditing && link.url && (
                    <a href={link.url} target="_blank" rel="noreferrer" className="text-xs bg-black text-white px-3 py-1 rounded-md">გადასვლა</a>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}

export default Contact;