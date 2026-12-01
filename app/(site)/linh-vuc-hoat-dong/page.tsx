"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const renderFeaturedLayout = (services: any[]) => {
  if (services.length === 0) return null;
  const featured = services[0];
  const others = services.slice(1);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2">
        <ServiceCard data={featured} isLarge={true} />
      </div>
      <div className="flex flex-col gap-8">
        {others.slice(0, 2).map(srv => <ServiceCard key={srv.id} data={srv} />)}
      </div>
      {others.length > 2 && (
        <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-8 mt-4">
           {others.slice(2).map(srv => <ServiceCard key={srv.id} data={srv} />)}
        </div>
      )}
    </div>
  );
};

const getLayoutClass = (layout: string) => {
    switch (layout) {
        case 'grid-cols-2': return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-2';
        case 'grid-cols-3': return 'grid-cols-1 md:grid-cols-3 lg:grid-cols-3';
        case 'grid-cols-4': return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4';
        default: return 'grid-cols-1 md:grid-cols-3 lg:grid-cols-3';
    }
};

export default function ServicesPage() {
  const [config, setConfig] = useState({ 
      title: "Lĩnh vực hoạt động", 
      description: "", 
      bannerUrl: "https://placehold.co/1920x600?text=Banner",
      layout: "grid-cols-3" 
  });
  
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
      const loadData = async () => {
          try {
              const headers = { "ngrok-skip-browser-warning": "true" };
              const [tagsRes, servicesRes] = await Promise.all([
                  fetch(`${API_URL}/public/navbar-tags`, { headers }),
                  fetch(`${API_URL}/public/services`, { headers }) // GỌI API MỚI
              ]);
              
              if (tagsRes.ok && servicesRes.ok) {
                  const tagsTree = await tagsRes.json();
                  const allServices = await servicesRes.json();
                  
                  const parentTag = tagsTree.find((t: any) => t.slug === 'linh-vuc-hoat-dong' || t.slug === 'services');
                  
                  if (parentTag) {
                      // Bốc Config từ ServiceItem của mục cha
                      const parentService = allServices.find((s: any) => s.slug === parentTag.slug);
                      if (parentService) {
                          let lay = "grid-cols-3";
                          try {
                              const parsed = JSON.parse(parentService.content);
                              if (parsed.layout) lay = parsed.layout;
                          } catch(e) {}

                          setConfig({
                              title: parentService.name,
                              description: parentService.description,
                              bannerUrl: parentService.banner || "https://placehold.co/1920x600?text=Banner",
                              layout: lay
                          });
                      }

                      // Lắp data cho thẻ con
                      if (parentTag.children) {
                          const servicesData = parentTag.children.map((child: any) => {
                              const service = allServices.find((s: any) => s.slug === child.slug);
                              return {
                                  id: child.id,
                                  title: service?.name || child.name, 
                                  slug: child.slug,  
                                  thumbnail: service?.thumbnail || "",
                                  bannerUrl: service?.banner || "" 
                              };
                          });
                          setServices(servicesData);
                      }
                  }
              }
          } catch (error) { console.error("Lỗi:", error); } finally { setLoading(false); }
      };

      loadData();
  }, []);

  return (
    <main className="min-h-screen bg-slate-50 pb-[0px] md:pb-[0px]">
      <div className="w-full pb-[100px] md:pb-[120px] shadow-2xl" style={{ backgroundColor: '#e7eaec' }}>
        <div className="relative w-full h-[40vh] md:h-[780px] flex items-center justify-center overflow-hidden border-b-4" style={{ borderColor: '#e31837' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={config.bannerUrl} alt="Banner" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/50"></div>
          <div className="relative z-10 text-center text-white px-4">
            <h1 className="text-4xl md:text-5xl font-extrabold mb-4 uppercase tracking-wide drop-shadow-lg">{config.title}</h1>
            <p className="text-lg md:text-xl max-w-2xl mx-auto opacity-90 drop-shadow">{config.description}</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-16 md:mt-24">
          {loading ? (
              <div className="text-center py-20 flex flex-col items-center text-gray-500">
                  <div className="animate-spin rounded-full h-8 w-8 border-2 border-[#1352a1] border-t-transparent mb-3"></div>
                  Đang tải dữ liệu lĩnh vực...
              </div>
          ) : services.length === 0 ? (
              <div className="text-center py-20 border-2 border-dashed border-gray-400 rounded-xl">Chưa có dữ liệu.</div>
          ) : config.layout === "featured-1-2" ? (
              renderFeaturedLayout(services)
          ) : (
              <div className={`grid gap-x-6 gap-y-16 md:gap-y-20 ${getLayoutClass(config.layout)}`}>
                  {services.map(srv => <ServiceCard key={srv.id} data={srv} />)}
              </div>
          )}
        </div>
      </div>
    </main>
  );
}

function ServiceCard({ data, isLarge = false }: { data: any, isLarge?: boolean }) {
  const finalSlug = data.slug.includes('/') ? data.slug : `linh-vuc-hoat-dong/${data.slug}`;

  return (
    <Link href={`/${finalSlug}`} className="block h-full group flex flex-col items-center">
      <div className="w-full flex flex-col h-full relative">
        <div className={`relative w-full overflow-hidden shrink-0 ${isLarge ? 'h-80' : 'h-64'}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img 
            src={data.thumbnail || data.bannerUrl || "https://placehold.co/600x400?text=No+Image"} 
            alt={data.title} 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
          />
        </div>
        <div className="relative z-10 w-[90%] mx-auto -mt-10 p-4 shadow-xl flex items-center justify-center min-h-[85px] transition-colors duration-300" style={{ backgroundColor: '#0c356e', borderBottom: '4px solid #e31837' }}>
          <h3 className="text-white font-bold text-center text-[15px] md:text-[17px] uppercase leading-snug line-clamp-2 drop-shadow-sm">{data.title}</h3>
        </div>
        <div className="mt-8 mb-4 flex justify-center w-full">
          <span className="text-white font-bold text-sm px-8 py-2.5 rounded hover:opacity-90 transition-opacity shadow-md" style={{ backgroundColor: '#e31837' }}>XEM CHI TIẾT</span>
        </div>
      </div>
    </Link>
  );
}