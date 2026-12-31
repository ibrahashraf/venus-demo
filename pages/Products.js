import ProductBox from "@/components/ProductBox";
import { ArrowLeftIcon , XIcon, FadersHorizontalIcon , SortAscendingIcon  } from "@phosphor-icons/react";
import {  useEffect, useRef, useState } from "react";
import ReactSlider from 'react-slider';
import { useRouter } from "next/router";
import ProductSkeleton from "@/components/ProductSkeleton";
import ErrorBoundary from "@/components/ErrorBoundary";
import axiosClient from "@/lib/axiosClient";
import Head from "next/head";


export default function Products({  }) {
  const [ products, setProducts ] = useState([]);
  const [ page, setPage ] = useState(1);
  const [ pages, setPages ] = useState(1);
  const [ loading, setLoading ] = useState(false);

  const [ categories, setCategories ] = useState([]);
  const [ selectedCategory, setSelectedCategory ] = useState(null);
  const [ selectedSizes, setSelectedSizes ] = useState([]);
  const [ selectedColors, setSelectedColors ] = useState([]);
  const [ sizes, setSizes ] = useState([]);
  const [ colors, setColors ] = useState([]);
  const [ openFilters, setOpenFilters ] = useState(false);
  const [ activeFilter, setActiveFilter ] = useState(null);
  const [ sortOption, setSortOption ] = useState('');
  const [ openSort, setOpenSort] = useState(false);
  const router = useRouter();
  const sortRef = useRef();
  const sortButtonRef = useRef();
  const fetchIdRef = useRef(0);
  const [ productsStateReady, setProductsStateReady ] = useState(false);
  const [ isRestoring, setIsRestoring ] = useState(false);
  const [ restorePage, setRestorePage ] = useState(1);
  const [ restoreScrollY, setRestoreScrollY ] = useState(null);
  const [ loadedPage, setLoadedPage ] = useState(0);
  const limit = 32  ;

  useEffect(() => {
    let savedState = null;
    if (sessionStorage.getItem("venus-products-return") === "true") {
      sessionStorage.removeItem("venus-products-return");
      const serializedState = sessionStorage.getItem("venus-products-return-state");
      sessionStorage.removeItem("venus-products-return-state");

      if (serializedState) {
        try {
          savedState = JSON.parse(serializedState);
        } catch (error) {
          console.error("Failed to restore products state:", error);
        }
      }
    }

    if (savedState) {
      setSelectedCategory(savedState.selectedCategory || null);
      setSelectedSizes(Array.isArray(savedState.selectedSizes) ? savedState.selectedSizes : []);
      setSelectedColors(Array.isArray(savedState.selectedColors) ? savedState.selectedColors : []);
      setSortOption(typeof savedState.sortOption === "string" ? savedState.sortOption : "");
      const savedPage = Number(savedState.page);
      setRestorePage(Number.isInteger(savedPage) && savedPage > 0 ? savedPage : 1);
      setRestoreScrollY(Number.isFinite(Number(savedState.scrollY)) ? Number(savedState.scrollY) : 0);
      setIsRestoring(true);
    }

    setProductsStateReady(true);
  }, []);

  useEffect(() => {
    const saveProductsState = (url) => {
      if (!url.split("?")[0].startsWith("/product/")) return;

      sessionStorage.setItem("venus-products-return-state", JSON.stringify({
        page,
        selectedCategory,
        selectedSizes,
        selectedColors,
        sortOption,
        scrollY: window.scrollY,
      }));
    };

    router.events.on("routeChangeStart", saveProductsState);
    return () => router.events.off("routeChangeStart", saveProductsState);
  }, [router.events, page, selectedCategory, selectedSizes, selectedColors, sortOption]);
  
  useEffect(() => {
    if (!productsStateReady) return;
    const requestId = ++fetchIdRef.current;

    async function fetchProducts() {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(limit),
        });
        if (selectedCategory?._id) params.set("category", selectedCategory._id);
        selectedSizes.forEach((size) => params.append("size", size));
        selectedColors.forEach((color) => params.append("color", color));
        if (sortOption) params.set("sort", sortOption);

        const { data } = await axiosClient.get(`/api/products?${params.toString()}`);
        if (requestId !== fetchIdRef.current) return;

        if (page === 1) {
          setProducts(data.products);
        } else {
          setProducts((prev) => [...prev, ...data.products]);
        }

        setPages(data.pages);
        setLoadedPage(page);
      } catch (error) {
        if (requestId === fetchIdRef.current) {
          console.error("Failed to fetch products:", error);
        }
      } finally {
        if (requestId === fetchIdRef.current) {
          setLoading(false);
        }
      }
    }

    fetchProducts();
  }, [productsStateReady, page, selectedCategory?._id, selectedSizes, selectedColors, sortOption]);

  useEffect(() => {
    if (!isRestoring || loadedPage === 0) return;

    if (loadedPage < Math.min(restorePage, pages)) {
      setPage(loadedPage + 1);
    } else {
      setIsRestoring(false);
    }
  }, [isRestoring, loadedPage, restorePage, pages]);

  useEffect(() => {
    if (isRestoring || restoreScrollY === null) return;

    window.scrollTo({ top: restoreScrollY });
    setRestoreScrollY(null);
  }, [isRestoring, restoreScrollY]);

  useEffect(() => {
    const { category } = router.query;
    if (!category || !categories.length) return;

    const Wantedcategory = categories.reduce((found, c) => {
      if (found) return found;

      if (String(c._id) === String(category)) {
        return c; // ✅ parent match
      }

      const child = c.children?.find(child => String(child._id) === String(category));
      if (child) {
        return child; // ✅ child match
      }

      return null;
    }, null);

    if (Wantedcategory) {
      setSelectedCategory(Wantedcategory);
      setPage(1);
    }
  }, [router.query, categories]);



  useEffect(() => {
    if (openFilters) {
      document.body.classList.add("overflow-hidden");
    } else {
      document.body.classList.remove("overflow-hidden");
    }
  }, [openFilters]);

  useEffect(() => {
    const handleClickOutSide = (e) => {
      const path = e.composedPath();
      if (!path.includes(sortRef.current) && !path.includes(sortButtonRef.current)) {
        setOpenSort(false);
      }
    };
    document.addEventListener("click", handleClickOutSide);
    return () => {
      document.removeEventListener("click", handleClickOutSide);
    };
  }, [openSort]);

  useEffect(() => {
    axiosClient.get("/api/categories").then(res => {
      setCategories(res.data);
    }).catch(err => console.log(err));
    axiosClient.get("/api/filtersizes").then(res => {setSizes(res.data[0]?.sizes || [])}).catch(err => console.log(err));
  }, []);

  useEffect(() => {
    const uniqueSizes = [
      ...new Set(products.flatMap((product) => product.variants.map((v) => v.size))),
    ];
    const uniqueColors = [
      ...new Set(products.flatMap((product) => product.variants.map((v) => v.color))),
    ];
    setSizes((currentSizes) => currentSizes.length ? currentSizes : uniqueSizes);
    setColors(uniqueColors);
  }, [products]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCategoryChange = (category) => {
    scrollToTop();
    if (selectedCategory?._id === category._id) {
      setSelectedCategory(null);
    } else {
      setSelectedCategory(category);
    }
    setPage(1);
  };

  const handleSizeChange = (size) => {
    scrollToTop();
    if (selectedSizes.includes(size)) {
      setSelectedSizes(selectedSizes.filter((s) => s !== size));
    } else {
      setSelectedSizes([...selectedSizes, size]);
    }
    setPage(1);
  };

  const handleColorChange = (color) => {
    scrollToTop();
    if (selectedColors.includes(color)) {
      setSelectedColors(selectedColors.filter((c) => c !== color));
    } else {
      setSelectedColors([...selectedColors, color]);
    }
    setPage(1);
  };
  const handleBackgroundClick = (e) => {
      if (e.target.id === "sideBarBackground") {
        setOpenFilters(false);
        setActiveFilter(null);
      }
    };

    const handleLoadMore = () => {
  if (loading || page >= pages) return;

  setPage(prev => prev + 1);
};
  const FilterButton = ({ title, onClick }) => (
    <button 
      onClick={onClick}
      className="flex justify-between items-center text-xl  text-neutral-800 px-4 py-3 rounded-sm shadow-sm border-b hover:bg-neutral-100"
    >
      <ArrowLeftIcon className="text-xl" />
      <span>{title}</span>
    </button>
  )

  const FilterOverlay = ({children}) => (
    <div className=" w-full overflow-y-auto h-[60vh] p-4 flex flex-col space-y-5  flex-grow ">
      {children}
    </div>
  );

  return (
    <>
      <Head>
        <title>المنتجات | Venus Outlet</title>
        <meta
          name="description"
          content="تسوق أحدث أزياء النساء وملابس الأطفال من فينوس أوتلت أونلاين واستفد من العروض الحصرية في مصر."
        />
      </Head>
      <ErrorBoundary>
        <div className=" min-h-screen bg-neutral-50">
          {/* Overlay when filters are open */}
          {openFilters && (
            <div className="fixed inset-0 bg-black bg-opacity-40 z-40" />
          )}

          {/* Sidebar */}
          {openFilters && (
            <div onClick={handleBackgroundClick} id="sideBarBackground" className="fixed inset-0 z-[51]  flex items-center justify-center bg-black/50">
            <aside className={"bg-neutral-50  shadow-lg border-neutral-200 fixed  py-6 h-screen w-screen md:w-1/2 lg:w-1/3 xl:w-1/4 top-0 right-0 z-50 animate-slideFromLeft"}>
              <div className="flex items-center justify-between p-4 ">
                <button onClick={() => setActiveFilter(null)}>
                  {activeFilter !== null && (
                    <ArrowLeftIcon className="text-3xl" />
                  )}
                </button>
                <h2 className="text-2xl font-bold">
                  {activeFilter === null && "خيارات التصفية"}
                  {activeFilter === "category" && "الأقسام"}
                  {activeFilter === "size" && "المقاس"}
                  {activeFilter === "color" && "اللون"}
                  {activeFilter === "price" && "السعر"}
                </h2>
                <button onClick={() => {setOpenFilters(false); setActiveFilter(null);}}>
                  <XIcon className="text-4xl" />
                </button>
              </div>
              <div className="flex flex-col gap-6   p-6 w-full ">
                {activeFilter === null && (
                  <div className="flex flex-col gap-4">
                    <FilterButton title={`الأقسام ${selectedCategory ? `(${selectedCategory.name})` : ""}`} onClick={() => setActiveFilter("category")} />
                    <FilterButton title={`المقاس ${selectedSizes.length > 0 ? `(${selectedSizes.length})` : ""}`} onClick={() => setActiveFilter("size")} />
                  </div>
                )} 
                { activeFilter === "category" && (
                    <FilterOverlay title={"Categories"}>
                      {categories.map((category) => (
                        <>
                          {/* <label key={category._id} className="flex items-center gap-5 text-lg">
                            <input 
                              type="checkbox"
                              checked={selectedCategory?._id === category._id}
                              onChange={() => handleCategoryChange(category)}
                              className="w-5 h-5"
                              hidden
                            />
                            <div className="w-6 h-6 bg-white border border-neutral-500 rounded-sm p-1">
                              {selectedCategory?._id === category._id && 
                                <div className="bg-accent w-full h-full z-10 rounded-sm"></div>
                              }
                            </div>
                            <span>{category.name}</span>
                          </label> */}
                          {category.children.length > 0 && (
                            <>
                              {category.children.map((child) => (
                                <label key={child._id} className="flex items-center gap-5 text-lg">
                                  <input 
                                    type="checkbox"
                                    checked={selectedCategory?._id === child._id}
                                    onChange={() => handleCategoryChange(child)}
                                    className="w-5 h-5"
                                    hidden
                                  />
                                  <div className="w-6 h-6 bg-white border border-neutral-500 rounded-sm p-1">
                                    {selectedCategory?._id === child._id && 
                                      <div className="bg-accent w-full h-full z-10 rounded-sm"></div>
                                    }
                                  </div>
                                  <span>{child.name}</span>
                                </label>
                              ))}
                            </>
                          )}
                        </>
                      ))}
                    </FilterOverlay>
                  )
                }
                { activeFilter === "size" && (
                    <FilterOverlay title={"Size"}>
                      {sizes.map((size) => (
                        <label key={size} className="flex items-center gap-5 text-lg">
                          <input 
                            type="checkbox"
                            checked={selectedSizes.includes(size)}
                            onChange={() => handleSizeChange(size)}
                            className="w-5 h-5"
                            hidden
                          />
                          <div className="w-6 h-6 bg-white border border-neutral-500 rounded-sm p-1">
                            {selectedSizes.includes(size) && 
                              <div className="bg-accent w-full h-full z-10 rounded-sm"></div>
                            }
                          </div>
                          <span>{size}</span>
                        </label>
                      ))}
                    </FilterOverlay>
                  )
                }
                  {/* Reset Filters Button */}
                  <div className="flex flex-col gap-5 absolute bottom-16 sm:bottom-4 w-full p-6 right-0">
                    <div>
                      <button
                        onClick={() => {
                          setOpenFilters(false);
                          setActiveFilter(null);
                        }}
                        className="w-full bg-primary hover:bg-neutral-800 text-white py-2 rounded-sm font-bold shadow-md transition-all"
                      >
                        تطبيق
                      </button>
                    </div>
                    <div className="flex flex-col justify-center w-full ">
                      <button
                        onClick={() => {
                          scrollToTop();
                          setSelectedSizes([]);
                          setSelectedColors([]);
                          setSelectedCategory(null);
                          setPage(1);
                        }}
                        className="w-full bg-accent hover:bg-red-700 text-white py-2 rounded-sm font-bold shadow-md transition-all"
                        disabled={!selectedSizes.length && !selectedColors.length && !selectedCategory}
                      >
                        الغاء
                      </button>
                    </div>
                  </div>
              </div>
            </aside>
            </div>
          )}
    
          {/* Main Content */}
          <main className="flex-1 p-8">
            {/*  mobile Filter button */}
            <div className="sticky top-16 sm:top-20 w-full z-30 bg-neutral-50 py-2  ">
              <div className="  flex justify-between items-center">
                <div>

                  <button
                    className=" flex sm:gap-2 items-center font-semibold py-3 px-1 underline text-md md:text-xl"
                    onClick={() => setOpenSort(!openSort)}
                    ref={sortButtonRef}
                  >
                    ترتيب حسب
                    <SortAscendingIcon />
                  </button>
                  {openSort && (
                    <div ref={sortRef} className="absolute top-16 left-0 w-60 z-30  flex flex-col  bg-white text-black shadow-lg rounded-sm border ">
                      <button 
                        onClick={() => {setOpenSort(false); setSortOption("newest"); setPage(1)}}
                        className={`block w-full px-4 py-2 hover:bg-gray-100 hover:text-red-500 rounded-b-lg transition text-right ${sortOption === "newest" ? " bg-neutral-50" : ""}`}
                      >
                        الأحدث
                      </button>
                      <button 
                        onClick={() => {setOpenSort(false); setSortOption("price-lowest"); setPage(1)}}
                        className={`block w-full px-4 py-2 hover:bg-gray-100 hover:text-red-500 rounded-b-lg transition text-right ${sortOption === "price-lowest" ? " bg-neutral-50" : ""}`}
                      >
                        السعر: من الأقل للأعلى
                      </button>
                      <button 
                        onClick={() => {setOpenSort(false); setSortOption("price-highest"); setPage(1)}}
                        className={`block w-full px-4 py-2 hover:bg-gray-100 hover:text-red-500 rounded-b-lg transition text-right ${sortOption === "price-highest" ? " bg-neutral-50" : ""}`}
                      >
                        السعر: من الأعلى للأقل
                      </button>
                    </div>
                  )}
                </div>
                <button
                  className=" flex sm:gap-2 items-center font-semibold py-3 px-1 underline text-md md:text-xl"
                  onClick={() => setOpenFilters(true)}
                >
                  تصفية
                  {  selectedSizes.length + selectedColors.length + Boolean(selectedCategory) > 0 && (
                    ` ( ${ selectedSizes.length + selectedColors.length + Boolean(selectedCategory)} )`
                  )}
                  <FadersHorizontalIcon />
                </button>
              </div>
              {/* breadcrumbs */}
              { selectedCategory && (<div className="justify-self-start max-sm:text-md mt-2 pb-2">
                   <button className="text-neutral-500 hover:text-primary" onClick={() => { scrollToTop(); setSelectedCategory(null); setPage(1); }}>كل الأقسام</button>
                {
                  selectedCategory?.parentCategory ? (
                    <>
                        <button className="text-neutral-500 hover:text-primary" onClick={() => { scrollToTop(); setSelectedCategory(categories.find((c) => c._id === selectedCategory?.parentCategory)); setPage(1); }}> / {categories.find((c) => c._id === selectedCategory?.parentCategory)?.name}</button>
                      <span> / {selectedCategory?.name}</span>
                    </>
                  ) : (
                    <span> / {selectedCategory?.name}</span>
                  ) 
                  
                }
              </div>)}
            </div>
    
            {/* Products Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-20">
                {products.map((product) => (
                  <div key={product._id}>
                    <ProductBox {...product} />
                  </div>
                ))}
                {loading && (
                  [...Array(8)].map((_, index) => (
                    <div key={`skeleton-${index}`}>
                      <ProductSkeleton />
                    </div>
                  ))
                )}
            </div>

            {page < pages && (
              <div className="flex justify-center mt-6">
                <button
                  type="button"
                  onClick={handleLoadMore}
                  disabled={loading}
                  className="px-6 py-2 bg-black text-white rounded-lg"
                >
                  {loading ? "جاري التحميل..." : "تحميل المزيد"}
                </button>
              </div>
            )}

          </main>
        </div>
      </ErrorBoundary>
    </>
  );
  
  
  
}


