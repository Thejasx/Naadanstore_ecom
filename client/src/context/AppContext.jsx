import { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../utils/api";

export const AppContext = createContext();

export const AppContextProvider = ({ children }) => {

    const currency = import.meta.env.VITE_CURRENCY || '₹';

    const navigate = useNavigate();
    const [user, setUser] = useState(null)
    const [isSeller, setIsSeller] = useState(false)
    const [showUserLogin, setshowUserLogin] = useState(false)
    const [products, setProducts] = useState([])
    const [categories, setCategories] = useState([])
    const [cartItems, setcartItems] = useState({})
    const [searchQuery, setSearchQuery] = useState('')
    const [loading, setLoading] = useState(true)
    const [isColdStart, setIsColdStart] = useState(false)

    // Immediate lightweight backend ping to initiate cold-start wake-up early
    const pingBackend = async () => {
        try {
            await api.get('/health');
        } catch (err) {
            console.log('[Server Warmup] Ping sent to wake server:', err.message);
        }
    };

    // fetch products from API
    const fetchProducts = async () => {
        try {
            const { data } = await api.get('/products');
            if (data.success) {
                setProducts(data.products);
            }
        } catch (error) {
            console.error('Error fetching products:', error);
        } finally {
            setLoading(false);
        }
    }

    // fetch categories from API
    const fetchCategories = async () => {
        try {
            const { data } = await api.get('/categories');
            if (data.success) {
                setCategories(data.categories);
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    }

    //add product to cart
    const addToCart = (itemId) => {
        let cartData = structuredClone(cartItems);

        if (cartData[itemId]) {
            cartData[itemId] += 1
        } else {
            cartData[itemId] = 1;
        }
        setcartItems(cartData);
        toast.success("Added to Cart")
    }


    //update cart item quantity
    const updateCartItem = (itemId, quantity) => {
        let cartData = structuredClone(cartItems);
        cartData[itemId] = quantity;
        setcartItems(cartData)
        toast.success("cart updated")
    }

    //remove product from cart
    const removeFromCart = (itemId) => {
        let cartData = structuredClone(cartItems);

        if (cartData[itemId]) {
            cartData[itemId] -= 1;
            if (cartData[itemId] === 0) {
                delete cartData[itemId];

            }
        }
        setcartItems(cartData);
        toast.success("Removed from Cart")
    }

    // get cart item count

    const getCartCount = () => {
        let totalCount = 0;
        for (const item in cartItems) {
            totalCount += cartItems[item]
        }
        return totalCount;
    }

    // get cart total amount
    const getCartAmount = () => {
        let totalAmount = 0;
        for (const items in cartItems) {
            let itemInfo = products.find((product) => product._id === items);
            if (itemInfo && cartItems[items] > 0) {
                totalAmount += itemInfo.offerPrice * cartItems[items]
            }
        }
        return Math.floor(totalAmount * 100) / 100;
    }


    useEffect(() => {
        // Trigger server warmup ping immediately
        pingBackend();

        // If loading takes longer than 2 seconds, indicate cold start to the user
        const coldTimer = setTimeout(() => {
            setIsColdStart(true);
        }, 2000);

        Promise.all([fetchProducts(), fetchCategories()]).finally(() => {
            clearTimeout(coldTimer);
            setIsColdStart(false);
        });

        // Check for stored user
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    }, [])


    const value = {
        navigate,
        user,
        setUser,
        setIsSeller,
        isSeller,
        showUserLogin,
        setshowUserLogin,
        products,
        categories,
        currency,
        addToCart,
        updateCartItem,
        removeFromCart,
        cartItems,
        searchQuery,
        setSearchQuery,
        getCartCount,
        getCartAmount,
        loading,
        isColdStart,
        fetchProducts,
        fetchCategories,
        setcartItems
    }

    return <AppContext.Provider value={value}>
        {children}
    </AppContext.Provider>


}

export const useAppContext = () => {
    return useContext(AppContext)

}




