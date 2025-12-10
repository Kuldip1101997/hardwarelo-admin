import React, { useContext, useRef, useState, useEffect } from 'react'
import { IoAddSharp, IoCloseCircleOutline } from "react-icons/io5";
import { IoIosClose } from "react-icons/io";
import { userContext } from './_app';
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import { ColorPicker, useColor } from "react-color-palette";
import "react-color-palette/css";
import { Api, ApiFormData } from '@/services/service';
import { useRouter } from 'next/router'
import { produce } from "immer"
import isAuth from '@/components/isAuth';
import * as XLSX from "xlsx";
import SelectSearch from 'react-select-search';
import 'react-select-search/style.css'
import Select from 'react-select';

function AddProduct(props) {
    const router = useRouter()
    console.log(router)
    console.log(router?.query?.id)
    const f = useRef(null);
    const [addProductsData, setAddProductsData] = useState({
        name: "",
        category: [],
        brand: "",
        price: "",
        offer: "",
        short_description: "",
        gender: "",
        long_description: "",
        price_slot: [
            {
                pincode: "",
                quantity: "",
                charge: 0,
                delivery_time: "",
            }
        ],
        // country_of_origin: "",
        // shelf_life: "",
        // manufacturer_name: "",
        // manufacturer_address: "",
        attributes: [],
        // quantity: "",
        stock: "",
        discount_type: "Percentage",
        recommended: [],
    })
    const [categoryData, setCategoryData] = useState([]);
    const [user, setUser] = useContext(userContext);
    const [file, setFile] = useState(null);

    const [varients, setvarients] = useState([
        {
            color: "",
            image: [],
            size: [{
                size: '',
                rate: 0
            }]
        },
    ]);
    const [openPopup, setOpenPopup] = useState(false);
    const [color, setColor] = useColor("#000000");
    const [currentIndex, setCurrentIndex] = useState(0);
    const [singleImg, setSingleImg] = useState('');
    const [singleSize, setSingleSize] = useState('');
    const [brandList, setBrandList] = useState([]);
    const [selectedcategory, setSelectedCategory] = useState({});

    const [options, setOptions] = useState([]);
    // const [selectedValue, setSelectedValue] = useState("");




    const handleClose = () => {
        setOpenPopup(false);
    };

    useEffect(() => {
        getCategory();
        getBrands();
        getProduct();
    }, [])

    useEffect(() => {
        if (router?.query?.id) {
            getProductById()
        }
    }, [])

    const getProduct = async () => {
        props.loader(true);
        Api("get", 'getProduct', '', router).then(
            (res) => {
                props.loader(false);
                const formattedOptions = res.data.map((item) => ({
                    value: item._id,
                    label: `${item.name} - ${item.categoryName}`,
                    item: item,
                }));
                setOptions(formattedOptions);
            },
            (err) => {
                props.loader(false);
                props.toaster({ type: "error", message: err?.message });
            }
        );
    };

    const handleChange = (selectedOptions) => {
        const selectedProducts = selectedOptions?.map(opt => opt.item) || [];
        setAddProductsData({ ...addProductsData, recommended: selectedProducts });
    };


    const handleFileUpload = (event) => {
        const selectedFile = event.target.files[0];
        if (selectedFile) {
            setFile(selectedFile);
            handleSubmit(selectedFile)
        }
    };

    const handleSubmit = (files) => {
        if (files) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const binaryStr = e.target.result;
                const workbook = XLSX.read(binaryStr, { type: "binary" });
                const sheetName = workbook.SheetNames[0];
                const sheet = workbook.Sheets[sheetName];
                let parsedData = XLSX.utils.sheet_to_json(sheet);

                // Clean keys
                parsedData = parsedData.map((row) => {
                    const cleanedRow = {};
                    Object.keys(row).forEach((key) => {
                        const cleanedKey = key.trim();
                        cleanedRow[cleanedKey] = row[key];
                    });
                    return cleanedRow;
                });

                // Transform & filter
                parsedData = parsedData
                    .map((row) => {

                        return {
                            pincode: row.pincode,
                            quantity: row.min_quantity,
                            charge: row.charge,
                            delivery_time: row.delivery_time,
                        };
                    })
                    .filter(Boolean); // Removes null entries
                setAddProductsData({ ...addProductsData, price_slot: parsedData })
                // setUploadedData(parsedData);
                // setPagination((prev) => ({
                //   ...prev,
                //   totalPages: Math.ceil(parsedData.length / prev.itemsPerPage),
                // }));

                console.log(parsedData);
            };
            reader.readAsBinaryString(files);
        } else {
            console.error("No file selected");
        }
    };

    const getBrands = async () => {
        props.loader(true);
        Api("get", 'getBrand', '', router).then(
            (res) => {
                props.loader(false);
                console.log("res================>", res);
                setBrandList(res?.data)
            },
            (err) => {
                props.loader(false);
                console.log(err);
                props.toaster({ type: "error", message: err?.message });
            }
        );
    }

    const getProductById = async (id) => {
        props.loader(true);
        Api("get", `getProductById/${router?.query?.id}`, '', router).then(
            (res) => {
                props.loader(false);
                console.log("res================>", res);
                if (res?.status) {

                    setAddProductsData({
                        name: res?.data?.name,
                        category: res?.data?.category?._id,
                        categoryName: res?.data?.category?.name,
                        brand: res?.data?.brand,
                        brandName: res?.data?.brandName,
                        price: res?.data?.price,
                        offer: res?.data?.offer,
                        short_description: res?.data?.short_description,
                        gender: res?.data?.gender,
                        long_description: res?.data?.long_description,
                        price_slot: res?.data?.price_slot,
                        attributes: res?.data?.attributes?.length > 0 ? res?.data?.attributes : res?.data?.category?.attributes,
                        stock: res?.data?.stock,
                        discount_type: res?.data?.discount_type,
                        recommended: res?.data?.recommended,
                    })

                    setvarients(res?.data?.varients)
                }
            },
            (err) => {
                props.loader(false);
                console.log(err);
                props.toaster({ type: "error", message: err?.message });
            }
        );
    }
    console.log(addProductsData)
    const getCategory = async () => {
        props.loader(true);
        Api("get", 'getCategory', '', router).then(
            (res) => {
                props.loader(false);
                console.log("res================>", res);
                res?.data?.forEach((element, i) => {
                    element.value = element._id;
                    element.label = element.name;

                    if (res.data.length === i + 1) {
                        setCategoryData(res?.data)
                    }
                });
            },
            (err) => {
                props.loader(false);
                console.log(err);
                props.toaster({ type: "error", message: err?.message });
            }
        );
    }

    const createProduct = async (e) => {
        e.preventDefault();

        // if (!addProductsData.category) {
        //     props.toaster({ type: "error", message: 'Category is required' });
        //     return
        // }

        // if (!varients.image) {
        //     props.toaster({ type: "error", message: 'Upload Photo is required' });
        //     return
        // }

        // if (selectedValue === "") {
        //     props.toaster({ type: "error", message: "Select recommended name is required" });
        //     return
        // }

        if (addProductsData.offer > 100 && addProductsData.discount_type === 'Percentage') {
            props.toaster({ type: "error", message: 'Percentage cannot be more than 100' });
            return
        }

        const data = {
            // recommended: selectedValue,
            ...addProductsData,
            userid: user?._id,
            // category: addProductsData.category._id,
            // categoryName: addProductsData.category.name,
            varients,
        }

        if (!data.brand) {
            delete data.brand
        }
        console.log(data)
        console.log(addProductsData)
        // return

        props.loader(true);
        Api("post", 'createProduct', data, router).then(
            (res) => {
                props.loader(false);
                console.log("res================>", res);
                if (res.status) {
                    setAddProductsData({
                        name: "",
                        category: [],
                        brand: "",
                        price: "",
                        offer: "",
                        short_description: "",
                        gender: "",
                        long_description: "",
                        price_slot: [
                            {
                                pincode: "",
                                quantity: "",
                                charge: 0,
                                delivery_time: "",
                            }
                        ],
                        // country_of_origin: "",
                        // shelf_life: "",
                        // manufacturer_name: "",
                        // manufacturer_address: "",
                        // quantity: "",
                        stock: "",
                        discount_type: "Percentage",
                        recommended: [],
                    })
                    setvarients([{
                        color: "",
                        image: [],
                        size: [{
                            size: '',
                            rate: 0
                        }]
                    }])
                    // setSelectedValue("")
                    router.push("/products");
                    props.toaster({ type: "success", message: res.data?.message });
                }
                else {
                    props.toaster({ type: "error", message: res?.data?.message });
                }
            },
            (err) => {
                props.loader(false);
                console.log(err);
                props.toaster({ type: "error", message: err?.message });
            }
        );
    }

    const updateProduct = async (e) => {
        e.preventDefault();

        // if (!addProductsData?.category?.length) {
        //     props.toaster({ type: "error", message: 'Category is required' });
        //     return
        // }

        // if (!varients?.image?.length) {
        //     props.toaster({ type: "error", message: 'Upload Photo is required' });
        //     return
        // }

        // if (selectedValue === "") {
        //     props.toaster({ type: "error", message: "Select recommended name is required" });
        //     return
        // }

        if (addProductsData.offer > 100 && addProductsData.discount_type === 'Percentage') {
            props.toaster({ type: "error", message: 'Percentage cannot be more than 100' });
            return
        }

        const data = {
            // recommended: selectedValue,
            ...addProductsData,
            userid: user?._id,
            // category: addProductsData.category._id,
            // categoryName: addProductsData.category.name,
            varients,
            id: router?.query?.id,
        }
        // if (addProductsData.brand) {
        //     data.brandName = brandList.find(f => f._id === productsData.brand).name;
        // }

        if (!data.brand) {
            delete data.brand

        }
        console.log(data)
        console.log(addProductsData)

        props.loader(true);
        Api("post", 'updateProduct', data, router).then(
            (res) => {
                props.loader(false);
                console.log("res================>", res);
                if (res.status) {
                    setAddProductsData({
                        name: "",
                        category: [],
                        brand: "",
                        price: "",
                        offer: "",
                        short_description: "",
                        gender: "",
                        long_description: "",
                        price_slot: [
                            {
                                pincode: "",
                                quantity: "",
                                charge: 0,
                                delivery_time: "",
                            }
                        ],
                        // country_of_origin: "",
                        // shelf_life: "",
                        // manufacturer_name: "",
                        // manufacturer_address: "",
                        // quantity: "",
                        stock: "",
                        discount_type: "Percentage",
                        recommended: [],
                    })
                    setvarients([{
                        color: "",
                        image: [],
                        size: []
                    }])
                    // setSelectedValue("")
                    router.push("/products");
                    props.toaster({ type: "success", message: res.data?.message });
                }
                else {
                    props.toaster({ type: "error", message: res?.data?.message });
                }
            },
            (err) => {
                props.loader(false);
                console.log(err);
                props.toaster({ type: "error", message: err?.message });
            }
        );
    }

    const handleImageChange = (event, i) => {
        const file = event.target.files[0];
        const data = new FormData()
        data.append('file', file)
        props.loader(true);
        ApiFormData("post", "user/fileupload", data, router).then(
            (res) => {
                props.loader(false);
                console.log("res================>", res);
                if (res.status) {
                    setvarients(
                        produce((draft) => {
                            draft[i].image.push(res.data.file)
                        })
                    );
                    // setvarients(res.data.file)
                    props.toaster({ type: "success", message: res.data.message });
                }
            },
            (err) => {
                props.loader(false);
                console.log(err);
                props.toaster({ type: "error", message: err?.message });
            }
        );
        const reader = new FileReader();
    };

    // const closeIcon = (item, i) => {
    //     const d = varients[i].image?.filter((f) => f !== item);
    //     setvarients(
    //         produce((draft) => {
    //             draft[i].image = d
    //         })
    //     );
    // }

    const closeIcon = (item, inx, imagesArr, i) => {
        const nextState = produce(imagesArr, draftState => {
            if (inx !== -1) {
                draftState.splice(inx, 1);
            }
        })
        setvarients(
            produce((draft) => {
                // console.log(draft)
                draft[i].image = nextState
            })
        );
    }

    const colorCloseIcon = (item, i) => {
        console.log(item, i)
        let data = varients
        if (i > -1) {
            data.splice(i, 1);
        }
        console.log(data)
        setvarients([...data])
    }

    const priceSlotsCloseIcon = (item, i) => {
        console.log(item, i)
        let data = addProductsData.price_slot
        if (i > -1) {
            data.splice(i, 1);
        }
        console.log(data)
        setAddProductsData({ ...addProductsData, price_slot: data })
    }

    const closeIcons = (inx, imagesArr, i) => {

        const nextState = produce(imagesArr, draftState => {
            if (inx !== -1) {
                draftState.splice(inx, 1);
            }
        })

        setvarients(
            produce((draft) => {
                // console.log(draft)
                draft[i].size = nextState
            })
        );
    }

    const qtyVarient = (i, inxd) => {
        let data = []
        let d = varients[i].selected
        d.forEach((item, inx) => {
            if (inx !== inxd) data.push(item)
        });
        setvarients(
            produce((draft) => {
                draft[i].selected = data
            })
        );
    }

    const Patametertype = ({ item = [], i }) => {
        console.log(item)
        return <div className='col-span-4 grid md:grid-cols-6 grid-cols-1 w-full gap-3'>
            {item.map((slot, inx) => (
                <div className='flex flex-col justify-start items-start border border-custom-newGrayColor rounded-[8px] md:p-5 p-[12px] relative'>
                    <IoCloseCircleOutline className='text-red-700 cursor-pointer h-5 w-5 absolute top-[20px] right-[20px]' onClick={() => { closeIcons(inx, item, i) }} />

                    <div className='flex flex-col justify-start items-start w-full mt-5'>
                        <p className='text-custom-darkGray text-sm font-semibold pb-2'>Size</p>
                        <input type='text' className='md:w-[126px] w-[87px] md:h-[42px] h-[40px] bg-transparent border border-custom-offWhite px-3 rounded outline-none font-normal text-sm text-black NunitoSans'
                            value={slot?.size}
                            onChange={(e) => {
                                console.log(e)
                                setvarients(
                                    produce((draft) => {
                                        draft[i].size[inx].size = e.target.value;
                                        console.log(draft)
                                    })
                                );
                            }}
                            min={1}
                            required
                        />
                    </div>

                    <div className='flex flex-col justify-start items-start w-full mt-5'>
                        <p className='text-custom-darkGray text-sm font-semibold NunitoSans pb-2'>Rate</p>
                        <input type='number' className='md:w-[126px] w-[87px] md:h-[42px] h-[40px] bg-transparent border border-custom-offWhite px-3 rounded outline-none font-normal text-sm text-black NunitoSans'
                            value={slot?.rate}
                            onChange={(e) => {
                                console.log(e)
                                setvarients(
                                    produce((draft) => {
                                        draft[i].size[inx].rate = e.target.value;
                                    })
                                );
                            }}
                            min={1}
                            required
                        />
                    </div>
                </div>))}

            <div className='flex justify-end items-end w-full'>
                <p className='bg-custom-red flex justify-center items-center cursor-pointer md:h-[50px] h-[40px] md:w-[177px] w-full rounded-[5px] NunitoSans text-white font-normal md:text-xl text-base'
                    onClick={() => {
                        console.log(varients)
                        setvarients(
                            produce((draft) => {
                                draft[i].size?.push({
                                    size: '',
                                    rate: 0
                                })
                            })
                        );
                    }}>Add more</p>
            </div>
        </div>
    }

    return (
        <section className="w-full h-full bg-transparent md:pt-3 pt-2 pb-5 pl-5 pr-5">
            <div className='md:pt-[0px] pt-[0px] h-full overflow-scroll no-scrollbar'>
                <p className="text-white font-bold md:text-[32px] text-2xl md:pb-0 pb-3">Add Product</p>

                <form className='pb-14' onSubmit={router?.query?.id ? updateProduct : createProduct}>
                    <div className='pt-5 md:pb-10 bg-transparent h-full w-full md:mt-9'>

                        <div className='md:px-10 px-5 pb-5 bg-white h-full w-full boxShadow'>
                            <div className='grid md:grid-cols-2 grid-cols-1 w-full md:gap-5 gap-3'>
                                <div className='pt-5 w-full'>
                                    <p className='text-custom-darkGray text-base font-normal pb-1'>Product Name</p>
                                    <div className='relative'>
                                        <input className='bg-transparent w-full md:h-[46px] h-[40px] pl-12 pr-5 border border-custom-newGray  rounded-[10px] outline-none text-custom-darkGrayColor text-base font-light' type='text' placeholder='Product Name'
                                            value={addProductsData.name}
                                            onChange={((e) => {
                                                setAddProductsData({ ...addProductsData, name: e.target.value })
                                            })}
                                            required
                                        />
                                        <img className='w-[18px] h-[18px] absolute md:top-[13px] top-[10px] left-5' src='/box-add.png' />
                                    </div>
                                </div>

                                <div className='md:pt-5 w-full'>
                                    <p className='text-custom-darkGray text-base font-normal pb-1'>Category</p>
                                    <div className='relative px-3 w-full bg-transparent border border-custom-newGray rounded-[10px]'>
                                        <select
                                            value={addProductsData.category}
                                            onChange={(newValue) => {
                                                console.log(newValue)
                                                const cat = categoryData.find(f => f._id === newValue.target.value)
                                                setAddProductsData({ ...addProductsData, category: newValue.target.value, categoryName: cat?.name, attributes: cat?.attributes || [] })
                                                setSelectedCategory(cat)
                                            }}
                                            required
                                            className='bg-transparent w-full md:h-[46px] h-[40px] pl-8 pr-5  outline-none text-custom-darkGrayColor text-base font-light' placeholder='Category' >
                                            <option value={JSON.stringify({})} className='p-5'>Category</option>
                                            {categoryData?.map((item, i) => (<option key={i} value={item._id} className='p-5'>{item.name}</option>))}
                                        </select>
                                        <img className='w-[18px] h-[18px] absolute md:top-[13px] top-[10px] left-5' src='/box-add.png' />
                                    </div>
                                </div>

                                <div className='w-full'>
                                    <p className='text-custom-darkGray text-base font-normal pb-1'>Brand</p>
                                    <div className='relative px-3 w-full bg-transparent border border-custom-newGray rounded-[10px]'>
                                        <select onChange={(newValue) => {
                                            const cat = brandList.find(f => f._id === newValue.target.value)
                                            setAddProductsData({ ...addProductsData, brand: newValue.target.value, brandName: cat?.name })
                                        }} value={addProductsData.brand} className='bg-transparent w-full md:h-[46px] h-[40px] pl-8 pr-5  outline-none text-custom-darkGrayColor text-base font-light' placeholder='Select Parameter Type' >
                                            <option value='' className='p-5'>Select Brand</option>
                                            {brandList.map((brand, i) => (<option key={i} value={brand._id} className='p-5 font-normal'>{brand.name}</option>))}
                                        </select>
                                        <img className='w-[18px] h-[18px] absolute md:top-[13px] top-[10px] left-5' src='/box-add.png' />
                                    </div>
                                </div>

                                <div className='w-full'>
                                    <p className='text-custom-darkGray text-base font-normal pb-1'>Price Per unit</p>
                                    <div className='relative'>
                                        <input className='bg-transparent w-full md:h-[46px] h-[40px] pl-12 pr-5 border border-custom-newGray rounded-[10px] outline-none text-custom-darkGrayColor text-base font-light' type='text' placeholder='Price per unit'
                                            value={addProductsData.price}
                                            onChange={((e) => {
                                                setAddProductsData({ ...addProductsData, price: e.target.value })
                                            })}
                                            required
                                        />
                                        <img className='w-[18px] h-[18px] absolute md:top-[13px] top-[10px] left-5' src='/box-add.png' />
                                    </div>
                                </div>

                                <div className='w-full flex justify-between items-center md:gap-5 gap-3'>
                                    <div className='w-full'>
                                        <p className='text-custom-darkGray text-base font-normal pb-1'>Discount</p>
                                        <div className='relative'>
                                            <input className='bg-transparent w-full md:h-[46px] h-[40px] pl-12 pr-5 border border-custom-newGray rounded-[10px] outline-none text-custom-darkGrayColor text-base font-light' type='number' placeholder='Discount'
                                                value={addProductsData.offer}
                                                onChange={((e) => {
                                                    setAddProductsData({ ...addProductsData, offer: e.target.value })
                                                })}
                                                required
                                            />
                                            <img className='w-[18px] h-[18px] absolute md:top-[13px] top-[10px] left-5' src='/box-add.png' />
                                        </div>
                                    </div>

                                    <div className='w-full'>
                                        <p className='text-custom-darkGray text-base font-normal pb-1'>Discount Type</p>
                                        <div className='relative px-3 w-full bg-transparent border border-custom-newGray rounded-[10px]'>
                                            <select className='bg-transparent w-full md:h-[46px] h-[40px] pl-8 pr-5  outline-none text-custom-darkGrayColor text-base font-light' placeholder='Select Discount Type'
                                                value={addProductsData.discount_type}
                                                onChange={(newValue) => {
                                                    setAddProductsData({ ...addProductsData, discount_type: newValue.target.value })
                                                }}
                                                required
                                            >
                                                <option value='Percentage' className='p-5'>Percentage</option>
                                                <option value='Normal' className='p-5'>Normal</option>
                                            </select>
                                            <img className='w-[18px] h-[18px] absolute md:top-[13px] top-[10px] left-5' src='/box-add.png' />
                                        </div>
                                    </div>
                                </div>

                                {/* <div className='w-full'>
                                    <p className='text-custom-darkGray text-base font-normal pb-1'>Minimum Quantity for Order</p>
                                    <div className='relative'>
                                        <input className='bg-transparent w-full md:h-[46px] h-[40px] pl-12 pr-5 border border-custom-newGray rounded-[10px] outline-none text-custom-darkGrayColor text-base font-light' type='number' placeholder='Minimum Quantity for Order'
                                            value={addProductsData.quantity}
                                            onChange={((e) => {
                                                setAddProductsData({ ...addProductsData, quantity: e.target.value })
                                            })}
                                            required
                                            min={0}
                                        />
                                        <img className='w-[18px] h-[18px] absolute md:top-[13px] top-[10px] left-5' src='/box-add.png' />
                                    </div>
                                </div> */}

                                <div className='w-full'>
                                    <p className='text-custom-darkGray text-base font-normal pb-1'>Stock</p>
                                    <div className='relative'>
                                        <input className='bg-transparent w-full md:h-[46px] h-[40px] pl-12 pr-5 border border-custom-newGray rounded-[10px] outline-none text-custom-darkGrayColor text-base font-light' type='number' placeholder='Stock'
                                            value={addProductsData.stock}
                                            onChange={((e) => {
                                                setAddProductsData({ ...addProductsData, stock: e.target.value })
                                            })}
                                            required
                                            min={0}
                                        />
                                        <img className='w-[18px] h-[18px] absolute md:top-[13px] top-[10px] left-5' src='/box-add.png' />
                                    </div>
                                </div>
                            </div>


                            <div className='md:pt-5 pt-3 w-full'>
                                <p className='text-custom-darkGray text-base font-normal pb-1'>Recommended</p>
                                <div className='w-full'>
                                    <Select
                                        isMulti
                                        options={options}
                                        value={options.filter(opt =>
                                            addProductsData?.recommended?.some(sel => sel._id === opt.value)
                                        )}
                                        onChange={handleChange}
                                        placeholder="Select Recommended Products..."
                                        classNamePrefix="select"
                                        styles={{
                                            control: (base) => ({
                                                ...base,
                                                borderColor: '#e0e0e0',          // dark gray border
                                                backgroundColor: '#f9f9f9',       // light gray background
                                                boxShadow: 'none',
                                                '&:hover': {
                                                    borderColor: '#eeeeee',       // black on hover
                                                },
                                                padding: '4px',
                                                borderRadius: '0.5rem',
                                                color: '#000000',
                                            }),
                                            menu: (base) => ({
                                                ...base,
                                                backgroundColor: '#f5f5f5',       // light gray dropdown
                                                border: '1px solid #ccc',
                                                borderRadius: '0.5rem',
                                            }),
                                            option: (base, state) => ({
                                                ...base,
                                                backgroundColor: state.isSelected
                                                    ? '#333333'                  // dark gray selected
                                                    : state.isFocused
                                                        ? '#e0e0e0'                  // hover light gray
                                                        : '#f5f5f5',                 // default light background
                                                color: '#000000',
                                                ':active': {
                                                    backgroundColor: '#333333',
                                                    color: '#ffffff',
                                                },
                                            }),
                                            multiValue: (base) => ({
                                                ...base,
                                                backgroundColor: '#e0e0e0',       // light gray pill background
                                                borderRadius: '0.375rem',
                                            }),
                                            multiValueLabel: (base) => ({
                                                ...base,
                                                color: '#000000',                // black text
                                                fontWeight: '500',

                                            }),
                                            multiValueRemove: (base) => ({
                                                ...base,
                                                color: '#000000',
                                                ':hover': {
                                                    backgroundColor: '#000000',
                                                    color: 'white',
                                                },
                                            }),
                                            placeholder: (base) => ({
                                                ...base,
                                                color: '#777777',                // medium gray placeholder
                                            }),
                                        }}
                                    />
                                </div>
                            </div>



                            <div className='md:pt-5 pt-3 w-full'>
                                <p className='text-custom-darkGray text-base font-normal pb-1'>Short Description</p>
                                <div className='relative'>
                                    <input className='bg-transparent w-full md:h-[46px] h-[40px] pl-12 pr-5 border border-custom-newGray rounded-[10px] outline-none text-custom-darkGrayColor text-base font-light' type='text' placeholder='Short Description'
                                        value={addProductsData.short_description}
                                        onChange={((e) => {
                                            setAddProductsData({ ...addProductsData, short_description: e.target.value })
                                        })}
                                        required
                                    />
                                    <img className='w-[18px] h-[18px] absolute md:top-[13px] top-[10px] left-5' src='/box-add.png' />
                                </div>
                            </div>

                            {/* <div className='pt-5'>
                                <p className='text-custom-darkGray text-base font-normal pb-1'>Gender</p>
                                <div className='relative px-3 w-full bg-transparent border border-custom-newGray rounded-[10px]'>
                                    <select
                                        value={addProductsData.gender}
                                        onChange={(newValue) => {
                                            setAddProductsData({ ...addProductsData, gender: newValue.target.value })
                                        }}
                                        required
                                        className='bg-transparent w-full md:h-[46px] h-[40px] pl-8 pr-5  outline-none text-custom-darkGrayColor text-base font-light' placeholder='Select Gender' >
                                        <option value='' className='p-5'>Select Gender</option>
                                        <option value='Male' className='p-5'>Male</option>
                                        <option value='Female' className='p-5'>Female</option>
                                        <option value='Unisex' className='p-5'>Unisex</option>
                                    </select>
                                    <img className='w-[18px] h-[18px] absolute md:top-[13px] top-[10px] left-5' src='/box-add.png' />
                                </div>
                            </div> */}

                            <div className='md:pt-5 pt-3 w-full'>
                                <p className='text-custom-darkGray text-base font-normal pb-1'>Long Description</p>
                                <div className='relative'>
                                    <textarea className='bg-transparent w-full pl-12 pr-5 py-2 border border-custom-newGrayColor rounded-[10px] outline-none text-custom-darkGrayColor text-base font-light' rows={4} placeholder='Long Description'
                                        value={addProductsData.long_description}
                                        onChange={(e) => setAddProductsData({ ...addProductsData, long_description: e.target.value })}
                                        required
                                    />
                                    <img className='w-[18px] h-[18px] absolute md:top-[13px] top-[10px] left-5' src='/box-add.png' />
                                </div>
                            </div>





                            {/* <div className='pt-3'>
                                <p className='text-custom-darkGray text-base font-normal pb-1'>Country Of Origin</p>
                                <div className='relative'>
                                    <input className='bg-transparent w-full md:h-[46px] h-[40px] pl-12 pr-5 border border-custom-newGray rounded-[10px] outline-none text-custom-darkGrayColor text-base font-light' type='text' placeholder='Country Of Origin'
                                        value={addProductsData.country_of_origin}
                                        onChange={((e) => {
                                            setAddProductsData({ ...addProductsData, country_of_origin: e.target.value })
                                        })}
                                        required
                                    />
                                    <img className='w-[18px] h-[18px] absolute md:top-[13px] top-[10px] left-5' src='/box-add.png' />
                                </div>
                            </div> */}

                            {/* <div className='pt-3'>
                                <p className='text-custom-darkGray text-base font-normal pb-1'>Shelf Life</p>
                                <div className='relative'>
                                    <input className='bg-transparent w-full md:h-[46px] h-[40px] pl-12 pr-5 border border-custom-newGray rounded-[10px] outline-none text-custom-darkGrayColor text-base font-light' type='text' placeholder='Shelf Life'
                                        value={addProductsData.shelf_life}
                                        onChange={((e) => {
                                            setAddProductsData({ ...addProductsData, shelf_life: e.target.value })
                                        })}
                                        required
                                    />
                                    <img className='w-[18px] h-[18px] absolute md:top-[13px] top-[10px] left-5' src='/box-add.png' />
                                </div>
                            </div> */}

                            {/* <div className='pt-3'>
                                <p className='text-custom-darkGray text-base font-normal pb-1'>Manufacturer Name</p>
                                <div className='relative'>
                                    <input className='bg-transparent w-full md:h-[46px] h-[40px] pl-12 pr-5 border border-custom-newGray rounded-[10px] outline-none text-custom-darkGrayColor text-base font-light' type='text' placeholder='Manufacturer Name'
                                        value={addProductsData.manufacturer_name}
                                        onChange={((e) => {
                                            setAddProductsData({ ...addProductsData, manufacturer_name: e.target.value })
                                        })}
                                        required
                                    />
                                    <img className='w-[18px] h-[18px] absolute md:top-[13px] top-[10px] left-5' src='/box-add.png' />
                                </div>
                            </div> */}

                            {/* <div className='pt-3'>
                                <p className='text-custom-darkGray text-base font-normal pb-1'>Manufacturer Address</p>
                                <div className='relative'>
                                    <input className='bg-transparent w-full md:h-[46px] h-[40px] pl-12 pr-5 border border-custom-newGray rounded-[10px] outline-none text-custom-darkGrayColor text-base font-light' type='text' placeholder='Manufacturer Address'
                                        value={addProductsData.manufacturer_address}
                                        onChange={((e) => {
                                            setAddProductsData({ ...addProductsData, manufacturer_address: e.target.value })
                                        })}
                                        required
                                    />
                                    <img className='w-[18px] h-[18px] absolute md:top-[13px] top-[10px] left-5' src='/box-add.png' />
                                </div>
                            </div> */}

                            <div className='w-full'>

                                <p className='text-2xl font-medium text-custom-gray pt-5'>Varients</p>

                                {varients.map((item, i) => (<div key={i} className='w-full bg-transparent border border-custom-newGrayColor mt-5 p-5 rounded-[10px] relative'>



                                    {/* <div className='flex md:flex-row flex-wrap md:gap-5 gap-4 mt-5'>
                                        {item?.size?.map((ig, inx) => (<div className='flex gap-1' key={inx}>
                                            <IoCloseCircleOutline className='text-red-700 cursor-pointer h-5 w-5  left-[5px] top-[10px]' onClick={() => { closeIcons(ig, inx, item?.size, i) }} />
                                            <p className='text-black font-normal text-base'>{inx + 1}-</p>
                                            <p className='text-black font-normal text-base'>{ig?.name}</p>
                                        </div>
                                        ))}
                                    </div> */}



                                    <div className='flex md:flex-row flex-col justify-between items-center'>
                                        {/* <div className='md:w-[85%] w-full'>
                                            <p className='text-custom-darkGray text-base font-normal pb-1'>Color</p>
                                            <div className='relative'>
                                                <input type='text' className='bg-transparent w-full md:h-[46px] h-[40px] pl-5 pr-5 border border-custom-newGray rounded-[10px] outline-none text-custom-darkGrayColor text-base font-light'
                                                    value={item.color}
                                                    onChange={(e) => {
                                                        setvarients(
                                                            produce((draft) => {
                                                                draft[i].color = e.target.value
                                                            })
                                                        );
                                                    }}
                                                    required
                                                />
                                                <p className=' md:w-5 w-3 md:h-5 h-3 rounded-full absolute top-[13px] right-[10px] cursor-pointer border border-black' style={{ backgroundColor: item.color }} onClick={() => { setOpenPopup(true); setCurrentIndex(i); }}></p>


                                                <Dialog
                                                    open={openPopup}
                                                    onClose={handleClose}
                                                    aria-labelledby="draggable-dialog-title">
                                                    <div className='md:w-[400px] w-[330px]'>
                                                        <DialogTitle style={{ cursor: "move" }} id="draggable-dialog-title">
                                                            <p className='text-black font-bold text-xl text-center'>Color Picker</p>
                                                        </DialogTitle>
                                                        <DialogContent>
                                                            <ColorPicker color={color} onChange={setColor} />
                                                        </DialogContent>
                                                        <DialogActions className='!p-0 !flex !justify-center !items-center'>
                                                            <div className='!flex !justify-center !items-center px-[24px] pb-[24px] w-full gap-3'>
                                                                <button className='bg-custom-gray h-[45px] w-full rounded-[12px] NunitoSans text-white font-normal text-base' onClick={() => {
                                                                    setvarients(
                                                                        produce((draft) => {
                                                                            draft[i].color = color.hex
                                                                        })
                                                                    );
                                                                    setOpenPopup(false)
                                                                }}>Ok</button>
                                                                <button className='bg-custom-gray h-[45px] w-full rounded-[12px] NunitoSans text-white font-normal text-base' onClick={handleClose}>Cancel</button>
                                                            </div>
                                                        </DialogActions>
                                                    </div>
                                                </Dialog>
                                            </div>
                                        </div> */}

                                        <div className='flex md:justify-between justify-start items-start md:items-center md:w-auto w-full pt-[25px]'>
                                            <div className="relative">
                                                <div className="">
                                                    <div className="border-2 border-dashed border-custom-newGray md:h-[38px] w-[38px] rounded-[5px] flex flex-col justify-center  items-center bg-white">
                                                        <input
                                                            className="outline-none bg-custom-light md:w-[90%] w-[85%]"
                                                            type="text"
                                                            value={singleImg}
                                                            onChange={(text) => {
                                                                setSingleImg(text.target.value)
                                                            }}
                                                        />
                                                    </div>
                                                </div>

                                                <div className="absolute md:top-[10px] top-[3px] md:left-[9px] left-[10px]">
                                                    <IoAddSharp className="text-black w-[20px] h-[20px]"
                                                        onClick={() => {
                                                            f.current.click();
                                                        }} />
                                                    <input type="file"
                                                        ref={f}
                                                        className="hidden"
                                                        onChange={(event) => { handleImageChange(event, i) }}
                                                    />
                                                </div>

                                            </div>
                                            <p className='text-custom-darkGrayColor text-base font-normal ml-5'>Upload Photo</p>
                                        </div>


                                    </div>
                                    <div className='flex md:flex-row flex-wrap md:gap-5 gap-4 mt-5'>
                                        {item?.image?.map((ig, inx) => (<div className='relative' key={inx}>
                                            <img className='md:w-20 w-[85px] h-20 object-contain' src={ig} />
                                            <IoCloseCircleOutline className='text-red-700 cursor-pointer h-5 w-5 absolute left-[5px] top-[10px]' onClick={() => { closeIcon(ig, inx, item?.image, i) }} />
                                        </div>
                                        ))}
                                    </div>
                                    {/* <div className='pt-5'>
                                        <p className='text-custom-darkGray text-base font-normal pb-1'>Size</p>

                                        <MultiSelect className='w-[85%]'
                                            options={size}
                                            value={item.selected}
                                            onChange={(text) => {
                                                setvarients(
                                                    produce((draft) => {
                                                        draft[i].selected = text
                                                    })
                                                );
                                            }}
                                            required
                                            labelledBy="Select Staff"
                                            ClearSelectedIcon
                                        />
                                    </div> */}
                                </div>))}

                                {selectedcategory?.attributes?.map(f => f.name.toLowerCase())?.includes('color') && <div className='flex md:flex-row flex-col justify-start items-center w-full pt-5 md:gap-0 gap-5'>
                                    <div className='relative flex justify-center items-center md:w-auto w-full' onClick={() => {
                                        setvarients([
                                            ...varients,
                                            {
                                                color: "",
                                                image: [],
                                                size: [{
                                                    size: '',
                                                    rate: 0
                                                }]
                                            },
                                        ]);
                                    }}>
                                        <p className='bg-custom-red md:pr-8 md:h-[50px] h-[40px] md:w-[188px] w-full flex justify-center items-center rounded-[5px] md:text-xl text-base text-white font-normal'>Add more</p>
                                        <img className='md:w-[8px] w-[7px] md:h-[17px] h-[15px] absolute md:top-[18px] top-[13px] md:right-8 right-4 object-contain' src='/nextImg.png' />
                                    </div>
                                </div>}

                            </div>

                            <div className='pt-5'>
                                <p className='text-2xl font-medium text-custom-gray'>Pincode Slot</p>
                                <div className="border rounded-md p-2 w-full bg-custom-light flex justify-start items-center text-custom-blue font-normal">
                                    <label htmlFor="file-upload" className="cursor-pointer">
                                        Upload File:
                                    </label>
                                    <input
                                        id="file-upload"
                                        type="file"
                                        accept=".xlsx, .xls"
                                        onChange={handleFileUpload}
                                        className="ml-2"
                                    />
                                </div>
                                <div className='w-full bg-transparent border border-custom-newGrayColor mt-5 md:p-5 p-[12px] rounded-[8px] '>
                                    <div className='grid md:grid-cols-6 grid-cols-1 w-full gap-5'>
                                        {addProductsData?.price_slot?.map((slot, d) => (<div key={d} className='border border-custom-newGrayColors rounded p-5 w-full'>
                                            <div className='flex justify-between items-center w-full'>
                                                <p className='text-xl font-medium text-custom-gray'>Slot {d + 1}</p>
                                                <IoIosClose className='w-[30px] h-[30px] text-custom-darkGrayColors' onClick={() => { priceSlotsCloseIcon(slot, d) }} />
                                            </div>

                                            <div className='pt-5'>
                                                <p className='text-custom-darkGray text-sm font-semibold pb-2'>Pincode</p>
                                                <input className='md:w-full w-full md:h-[42px] h-[40px] bg-transparent border border-custom-offWhite px-3 rounded outline-none font-normal text-sm text-black NunitoSans'
                                                    type='text'
                                                    value={slot.pincode}
                                                    onChange={((e) => {
                                                        slot.pincode = e.target.value
                                                        setAddProductsData({ ...addProductsData })
                                                    })}
                                                    required
                                                />
                                            </div>

                                            <div className='pt-5'>
                                                <p className='text-custom-darkGray text-sm font-semibold pb-2'>Min Quantity</p>
                                                <input className='md:w-full w-full md:h-[42px] h-[40px] bg-transparent border border-custom-offWhite px-3 rounded outline-none font-normal text-sm text-black NunitoSans'
                                                    type='number'
                                                    value={slot.quantity}
                                                    onChange={((e) => {
                                                        slot.quantity = e.target.value
                                                        setAddProductsData({ ...addProductsData })
                                                    })}
                                                    required
                                                />
                                            </div>

                                            <div className='pt-5'>
                                                <p className='text-custom-darkGray text-sm font-semibold pb-2'>Shipping Charge</p>
                                                <input className='md:w-full w-full md:h-[42px] h-[40px] bg-transparent border border-custom-offWhite px-3 rounded outline-none font-normal text-sm text-black NunitoSans' type='number'
                                                    value={slot.charge}
                                                    onChange={((e) => {
                                                        slot.charge = e.target.value
                                                        setAddProductsData({ ...addProductsData })
                                                    })}
                                                    required
                                                />
                                            </div>

                                            <div className='pt-5'>
                                                <p className='text-custom-darkGray text-sm font-semibold pb-2'>Delivery Time</p>
                                                <input className='md:w-full w-full md:h-[42px] h-[40px] bg-transparent border border-custom-offWhite px-3 rounded outline-none font-normal text-sm text-black NunitoSans' type=''
                                                    value={slot.delivery_time}
                                                    onChange={((e) => {
                                                        slot.delivery_time = e.target.value
                                                        setAddProductsData({ ...addProductsData })
                                                    })}
                                                    required
                                                />
                                            </div>

                                        </div>))}
                                    </div>

                                    <div className='flex md:flex-row flex-col justify-end items-end w-full pt-5 md:gap-0 gap-5'>
                                        <div className='relative flex justify-center items-center md:w-auto w-full'
                                            onClick={() => {
                                                setAddProductsData(
                                                    {
                                                        ...addProductsData, price_slot: [...addProductsData.price_slot, {
                                                            pincode: "",
                                                            quantity: "",
                                                            charge: 0,
                                                            delivery_time: "",
                                                        }]
                                                    }
                                                );
                                            }}>
                                            <button type="button" className='bg-custom-red  md:pr-8 md:h-[50px] h-[40px] md:w-[188px] w-full rounded-[5px] md:text-xl text-base text-white font-normal'>Add more</button>
                                            <img className='md:w-[8px] w-[7px] md:h-[17px] h-[15px] absolute md:top-[18px] top-[13px] md:right-8 right-4 object-contain' src='/nextImg.png' />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {addProductsData?.attributes && addProductsData?.attributes?.length > 0 &&
                                <div className="w-full">
                                    <p className="text-2xl font-medium text-custom-gray pt-5 pb-4">
                                        Attributes
                                    </p>
                                    <div className="border-custom-newGrayColor border px-4 py-5 rounded-md ">
                                        {addProductsData?.attributes?.map((attr, inx) => (
                                            <div className="w-full" key={inx}>
                                                <p className="text-custom-darkGray text-base font-normal pb-1">
                                                    {attr?.name}
                                                </p>
                                                <input
                                                    className="bg-transparent mb-5 w-full md:h-[46px] h-[40px] pl-6 pr-5 border border-custom-newGray rounded-[10px] outline-none text-custom-darkGrayColor text-base font-light"
                                                    type="text"
                                                    placeholder="Value"
                                                    value={attr?.value}
                                                    onChange={(e) => {
                                                        attr.value = e.target.value;
                                                        setAddProductsData({ ...addProductsData });
                                                    }}

                                                />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            }

                            <div className='flex md:flex-row flex-col justify-between items-center w-full pt-20 md:gap-0 gap-5'>
                                <div className='relative flex justify-center items-center md:w-auto w-full'>
                                    {/* <button className='bg-transparent md:pl-8 md:h-[50px] h-[40px] md:w-[168px] w-full rounded-[5px] border border-custom-gray md:text-xl text-base text-custom-gray font-normal'>Cancel</button>
                                    <img className='md:w-[24px] w-[20px] md:h-[24px] h-[20px] absolute md:top-[12px] top-[9px] md:left-7 left-5' src='/deleteImg.png' /> */}
                                </div>
                                <div className='relative flex justify-center items-center md:w-auto w-full'>
                                    <button className='bg-custom-red  md:pr-8 md:h-[50px] h-[40px] md:w-[188px] w-full rounded-[5px] md:text-xl text-base text-white font-normal' type="submit">{router?.query?.id ? 'Update' : 'Submit'}</button>
                                    <img className='md:w-[8px] w-[7px] md:h-[17px] h-[15px] absolute md:top-[18px] top-[13px] md:right-8 right-4 object-contain' src='/nextImg.png' />
                                </div>
                            </div>

                        </div>
                    </div>
                </form>

            </div>
        </section >
    )
}

export default isAuth(AddProduct)
