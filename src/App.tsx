import React, { useState, useEffect, useRef } from 'react';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  History, 
  Users, 
  Settings,
  Plus,
  Search,
  Trash2,
  Edit,
  ChevronRight,
  TrendingUp,
  DollarSign,
  PackageCheck,
  Menu,
  X,
  User,
  CreditCard,
  Bell,
  Shield,
  Globe,
  Store,
  QrCode,
  RefreshCw,
  Sun,
  Moon,
  Languages,
  BarChart2,
  AlertTriangle,
  Printer
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { cn, formatCurrency } from './lib/utils';
import { Product, Order, Stats, OrderItem, Customer } from './types';

// --- Components ---

const SidebarItem = ({ icon: Icon, label, active, onClick, isDarkMode }: { icon: any, label: string, active: boolean, onClick: () => void, isDarkMode?: boolean }) => (
  <button
    onClick={(e) => {
      e.stopPropagation();
      onClick();
    }}
    className={cn(
      "flex items-center w-full gap-3 px-4 py-3.5 text-sm font-semibold transition-all duration-300 rounded-xl sidebar-glow cursor-pointer relative z-10",
      active 
        ? "bg-brand-600 text-white shadow-[0_8px_20px_-6px_rgba(2,116,199,0.5)]" 
        : (isDarkMode ? "text-slate-400 hover:bg-slate-800 hover:text-slate-100" : "text-slate-500 hover:bg-slate-100 hover:text-slate-900")
    )}
  >
    <Icon size={20} strokeWidth={active ? 2.5 : 2} />
    <span>{label}</span>
  </button>
);

const StatCard = ({ title, value, icon: Icon, color, trend, isDarkMode }: { title: string, value: string | number, icon: any, color: string, trend?: string, isDarkMode?: boolean }) => (
  <div className={cn(
    "p-6 rounded-3xl group hover:translate-y-[-4px] transition-all duration-300 border",
    isDarkMode ? "bg-slate-900 border-slate-800" : "glass-card border-white/20"
  )}>
    <div className="flex items-center justify-between mb-6">
      <div className={cn("p-3 rounded-2xl shadow-lg transition-transform group-hover:scale-110 duration-300", color)}>
        <Icon size={24} className="text-white" />
      </div>
      {trend && (
        <div className="flex items-center gap-1 text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full text-xs font-bold">
          <TrendingUp size={14} />
          {trend}
        </div>
      )}
    </div>
    <h3 className={cn("text-sm font-semibold uppercase tracking-wider", isDarkMode ? "text-slate-400" : "text-slate-500")}>{title}</h3>
    <p className={cn("text-3xl font-extrabold mt-2 tracking-tight", isDarkMode ? "text-slate-100" : "text-slate-900")}>{value}</p>
  </div>
);

const PaymentBadge = ({ method }: { method: string }) => {
  const colors: Record<string, string> = {
    'Tiền mặt': 'bg-emerald-50 text-emerald-600 border-emerald-100',
    'Chuyển khoản': 'bg-blue-50 text-blue-600 border-blue-100',
    'Thẻ tín dụng': 'bg-indigo-50 text-indigo-600 border-indigo-100',
    'Ví điện tử': 'bg-amber-50 text-amber-600 border-amber-100'
  };
  
  return (
    <span className={cn(
      "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border",
      colors[method] || "bg-slate-50 text-slate-600 border-slate-100"
    )}>
      {method}
    </span>
  );
};

const PaymentQRModal = ({ 
  isOpen, 
  onClose, 
  onSuccess, 
  amount, 
  type 
}: { 
  isOpen: boolean, 
  onClose: () => void, 
  onSuccess: () => void, 
  amount: number, 
  type: 'bank' | 'wallet' 
}) => {
  const [countdown, setCountdown] = useState(10);
  const [isPaid, setIsPaid] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setCountdown(10);
      setIsPaid(false);
      return;
    }

    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsPaid(true);
          // Simulate auto-success after countdown
          setTimeout(onSuccess, 1500);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, onSuccess]);

  if (!isOpen) return null;

  const qrUrl = type === 'bank' 
    ? `https://img.vietqr.io/image/vcb-999999999-compact2.jpg?amount=${amount}&addInfo=ORDER${Date.now()}`
    : `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=MOMO_PAYMENT_${amount}_${Date.now()}`;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/80 backdrop-blur-md"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="relative w-full max-w-md bg-white rounded-[40px] shadow-2xl overflow-hidden p-8 text-center"
      >
        <div className="mb-6">
          <div className={cn(
            "w-16 h-16 rounded-2xl mx-auto flex items-center justify-center mb-4",
            type === 'bank' ? "bg-blue-50 text-blue-600" : "bg-rose-50 text-rose-600"
          )}>
            <QrCode size={32} strokeWidth={2.5} />
          </div>
          <h3 className="text-2xl font-black text-slate-900">Quét mã thanh toán</h3>
          <p className="text-slate-500 font-bold mt-1">
            {type === 'bank' ? 'Chuyển khoản ngân hàng' : 'Thanh toán qua Ví điện tử'}
          </p>
        </div>

        <div className="bg-slate-50 p-6 rounded-[32px] mb-6 relative group">
          <div className="absolute inset-0 bg-white/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-[32px] z-10">
            <p className="text-xs font-black text-slate-900 uppercase tracking-widest">Mã QR an toàn</p>
          </div>
          <img 
            src={qrUrl} 
            alt="Payment QR" 
            className="w-full aspect-square object-contain rounded-2xl shadow-sm"
          />
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <span className="text-sm font-bold text-slate-500">Số tiền</span>
            <span className="text-xl font-black text-brand-600">{formatCurrency(amount)}</span>
          </div>

          {isPaid ? (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl font-black flex items-center justify-center gap-2 border border-emerald-100"
            >
              <div className="w-5 h-5 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
              Đã nhận thanh toán! Đang xử lý...
            </motion.div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-center gap-2 text-slate-400 font-bold text-sm">
                <div className="w-2 h-2 bg-brand-500 rounded-full animate-pulse" />
                Đang chờ bạn quét mã... ({countdown}s)
              </div>
              <button 
                onClick={onSuccess}
                className="w-full py-4 bg-brand-600 text-white rounded-2xl font-black shadow-lg shadow-brand-200 hover:bg-brand-700 transition-all active:scale-[0.98]"
              >
                Tôi đã thanh toán xong
              </button>
            </div>
          )}
          
          <button 
            onClick={onClose}
            className="text-sm font-bold text-slate-400 hover:text-slate-600 transition-colors"
          >
            Hủy giao dịch
          </button>
        </div>
      </motion.div>
    </div>
  );
};



// --- Main App ---

export default function App() {
  const [user, setUser] = useState<any>({ username: 'Quản trị viên', email: 'admin@salespro.vn', avatar: null });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'pos' | 'orders' | 'settings' | 'customers' | 'inventory'>('dashboard');
  const [settingsTab, setSettingsTab] = useState<'store' | 'account' | 'notifications' | 'language'>('store');
  const [products, setProducts] = useState<Product[]>([]);
  const [bestSellers, setBestSellers] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [language, setLanguage] = useState<'vi' | 'en'>('vi');
  const [isProcessing, setIsProcessing] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('All');
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${protocol}//${window.location.host}`);

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'LOW_STOCK_ALERT') {
        const newNotifications = data.products.map((p: any) => ({
          id: Date.now() + Math.random(),
          title: 'Cảnh báo tồn kho thấp',
          message: `Sản phẩm "${p.name}" chỉ còn ${p.stock} sản phẩm trong kho.`,
          type: 'warning',
          timestamp: new Date()
        }));
        setNotifications(prev => [...newNotifications, ...prev].slice(0, 20));
        loadAppData();
      }
    };

    return () => ws.close();
  }, []);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  useEffect(() => {
    const savedHistory = localStorage.getItem('pos_search_history');
    if (savedHistory) {
      setSearchHistory(JSON.parse(savedHistory));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('pos_search_history', JSON.stringify(searchHistory));
  }, [searchHistory]);

  const addToSearchHistory = (query: string) => {
    if (!query.trim()) return;
    setSearchHistory(prev => {
      const filtered = prev.filter(item => item !== query);
      return [query, ...filtered].slice(0, 5); // Keep last 5 unique searches
    });
  };

  const clearSearchHistory = () => {
    setSearchHistory([]);
  };

  const [paymentMethod, setPaymentMethod] = useState('Tiền mặt');
  const [selectedCustomer, setSelectedCustomer] = useState<number | null>(null);
  const [viewingOrder, setViewingOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<any[]>([]);
  const [showQRModal, setShowQRModal] = useState(false);
  const [qrType, setQrType] = useState<'bank' | 'wallet'>('bank');
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [newProduct, setNewProduct] = useState({ name: '', price: '' as any, stock: '' as any, category: 'Điện tử' });
  const [showAddCustomerModal, setShowAddCustomerModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [newCustomer, setNewCustomer] = useState({ name: '', email: '', phone: '' });
  const [orderDateStart, setOrderDateStart] = useState<string>('');
  const [orderDateEnd, setOrderDateEnd] = useState<string>('');
  const [accountFormData, setAccountFormData] = useState({
    username: user?.username || '',
    email: user?.email || '',
  });
  const [storeFormData, setStoreFormData] = useState({
    name: 'SalesPro Store',
    phone: '0987 654 321',
    address: '123 Đường ABC, Quận 1, TP. Hồ Chí Minh',
    currency: 'VNĐ (Việt Nam Đồng)',
    timezone: '(GMT+07:00) Bangkok, Hanoi, Jakarta',
  });
  const [notificationSettings, setNotificationSettings] = useState({
    newOrder: true,
    lowStock: true,
    dailyReport: false,
    systemUpdate: true
  });

  useEffect(() => {
    if (user) {
      setAccountFormData({
        username: user.username || '',
        email: user.email || '',
      });
    }
  }, [user]);

  const handleUpdateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      const res = await window.fetch(`/api/account/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(accountFormData)
      });
      const data = await res.json();
      if (data.success) {
        setUser({ ...user, username: accountFormData.username, email: accountFormData.email });
        alert('Cập nhật tài khoản thành công!');
      } else {
        alert(data.message || 'Có lỗi xảy ra');
      }
    } catch (error) {
      alert('Lỗi kết nối');
    }
  };

  const handleUpdateStore = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await window.fetch('/api/store', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(storeFormData)
      });
      if (res.ok) {
        alert('Lưu cài đặt cửa hàng thành công!');
      }
    } catch (error) {
      alert('Lỗi kết nối');
    }
  };

  const handlePrintInvoice = (order: Order, items: OrderItem[]) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const html = `
      <html>
        <head>
          <title>Hóa đơn #${order.id.toString().padStart(4, '0')}</title>
          <style>
            body { font-family: 'Inter', sans-serif; padding: 40px; color: #1a1a1a; }
            .header { text-align: center; margin-bottom: 40px; }
            .header h1 { margin: 0; font-size: 24px; }
            .header p { margin: 5px 0; color: #666; }
            .details { margin-bottom: 30px; }
            .details p { margin: 5px 0; }
            table { border-collapse: collapse; margin-bottom: 30px; width: 100%; }
            th, td { padding: 12px; text-align: left; border-bottom: 1px solid #eee; }
            th { font-weight: bold; color: #666; }
            .totals { text-align: right; }
            .totals p { margin: 5px 0; }
            .totals .final { font-size: 18px; font-weight: bold; margin-top: 10px; }
            @media print {
              @page { margin: 0; }
              body { padding: 2cm; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>HÓA ĐƠN BÁN HÀNG</h1>
            <p>Mã đơn: #ORD-${order.id.toString().padStart(4, '0')}</p>
            <p>Ngày: ${new Date(order.created_at).toLocaleString('vi-VN')}</p>
          </div>
          
          <div class="details">
            <p><strong>Khách hàng:</strong> ${order.customer_name || 'Khách vãng lai'}</p>
            <p><strong>Phương thức thanh toán:</strong> ${order.payment_method}</p>
            <p><strong>Trạng thái:</strong> ${order.status}</p>
          </div>

          <table>
            <thead>
              <tr>
                <th>Sản phẩm</th>
                <th>Số lượng</th>
                <th>Đơn giá</th>
                <th>Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              ${items.map(item => `
                <tr>
                  <td>${item.name}</td>
                  <td>${item.quantity}</td>
                  <td>${item.price.toLocaleString('vi-VN')}đ</td>
                  <td>${(item.quantity * item.price).toLocaleString('vi-VN')}đ</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div class="totals">
            <p>Tổng tiền hàng: ${(order.total_amount + (order.discount_amount || 0)).toLocaleString('vi-VN')}đ</p>
            ${order.discount_amount ? `<p>Giảm giá: -${order.discount_amount.toLocaleString('vi-VN')}đ</p>` : ''}
            <p class="final">Tổng thanh toán: ${order.total_amount.toLocaleString('vi-VN')}đ</p>
          </div>
          
          <script>
            window.onload = () => {
              window.print();
              setTimeout(() => window.close(), 500);
            };
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
  };

  // Fetch data
  const loadAppData = async () => {
    try {
      const [productsRes, bestSellersRes, ordersRes, statsRes, customersRes, storeRes] = await Promise.all([
        window.fetch('/api/products'),
        window.fetch('/api/products/best-sellers'),
        window.fetch('/api/orders'),
        window.fetch('/api/stats'),
        window.fetch('/api/customers'),
        window.fetch('/api/store')
      ]);

      if (productsRes.ok) setProducts(await productsRes.json());
      if (bestSellersRes.ok) setBestSellers(await bestSellersRes.json());
      if (ordersRes.ok) setOrders(await ordersRes.json());
      if (statsRes.ok) setStats(await statsRes.json());
      if (customersRes.ok) setCustomers(await customersRes.json());
      if (storeRes.ok) {
        const storeData = await storeRes.json();
        if (storeData) {
          setStoreFormData({
            name: storeData.name || 'SalesPro Store',
            phone: storeData.phone || '0987 654 321',
            address: storeData.address || '123 Đường ABC, Quận 1, TP. Hồ Chí Minh',
            currency: storeData.currency || 'VNĐ (Việt Nam Đồng)',
            timezone: storeData.timezone || '(GMT+07:00) Bangkok, Hanoi, Jakarta',
          });
        }
      }
      
    } catch (error) {
      console.error("Error loading data:", error);
    }
  };

  useEffect(() => {
    loadAppData();
  }, []);

  const addToCart = (product: Product) => {
    const existing = cart.find(item => item.product_id === product.id);
    if (existing) {
      setCart(cart.map(item => 
        item.product_id === product.id 
          ? { ...item, quantity: item.quantity + 1 } 
          : item
      ));
    } else {
      setCart([...cart, { 
        product_id: product.id, 
        name: product.name, 
        quantity: 1, 
        price: product.price 
      }]);
    }
  };

  const removeFromCart = (productId: number) => {
    setCart(cart.filter(item => item.product_id !== productId));
  };

  const handleCheckout = async () => {
    if (cart.length === 0 || isProcessing) return;
    
    if (paymentMethod === 'Chuyển khoản' || paymentMethod === 'Ví điện tử') {
      setQrType(paymentMethod === 'Chuyển khoản' ? 'bank' : 'wallet');
      setShowQRModal(true);
      return;
    }

    await processOrder();
  };

  const processOrder = async () => {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const total_amount = subtotal - discountAmount;
    
    setIsProcessing(true);
    console.log("Starting checkout with payload:", { 
      items: cart, 
      total_amount, 
      discount_amount: discountAmount,
      coupon_code: appliedCoupon?.code,
      customer_id: selectedCustomer,
      payment_method: paymentMethod 
    });

    try {
      const res = await window.fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          items: cart, 
          total_amount, 
          discount_amount: discountAmount,
          coupon_code: appliedCoupon?.code,
          customer_id: selectedCustomer,
          payment_method: paymentMethod,
          status: 'Hoàn thành'
        })
      });
      if (res.ok) {
        alert("Thanh toán thành công!");
        setCart([]);
        setSelectedCustomer(null);
        setPaymentMethod('Tiền mặt');
        setCouponCode('');
        setAppliedCoupon(null);
        setDiscountAmount(0);
        await loadAppData();
        setActiveTab('orders');
        setShowQRModal(false);
      } else {
        const errorData = await res.json();
        alert("Thanh toán thất bại: " + (errorData.error || "Lỗi không xác định"));
      }
    } catch (error) {
      console.error("Checkout failed:", error);
      alert("Lỗi kết nối khi thanh toán.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUser({ ...user, avatar: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleTabChange = (tab: any) => {
    setActiveTab(tab);
    if (window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
  };

  const loadOrderDetails = async (orderId: number) => {
    try {
      const res = await window.fetch(`/api/orders/${orderId}/items`);
      if (res.ok) {
        setOrderItems(await res.json());
      }
    } catch (error) {
      console.error("Error loading order items:", error);
    }
  };

  const handleUpdateOrderStatus = async (orderId: number, newStatus: string) => {
    try {
      const res = await window.fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        setViewingOrder(prev => prev ? { ...prev, status: newStatus as any } : null);
        loadAppData();
      }
    } catch (error) {
      console.error("Error updating order status:", error);
    }
  };

  const handleApplyCoupon = async () => {
    if (!couponCode) return;
    try {
      const res = await window.fetch(`/api/coupons/validate/${couponCode}`);
      const data = await res.json();
      if (res.ok) {
        const coupon = data.coupon;
        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        if (subtotal < coupon.min_order_amount) {
          alert(`Đơn hàng tối thiểu ${formatCurrency(coupon.min_order_amount)} để áp dụng mã này.`);
          return;
        }

        let discount = 0;
        if (coupon.discount_type === 'percentage') {
          discount = (subtotal * coupon.discount_value) / 100;
        } else {
          discount = coupon.discount_value;
        }

        setAppliedCoupon(coupon);
        setDiscountAmount(discount);
        alert("Áp dụng mã giảm giá thành công!");
      } else {
        alert(data.message);
      }
    } catch (error) {
      alert("Lỗi khi kiểm tra mã giảm giá.");
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Điện tử':
        return {
          bg: isDarkMode ? 'bg-blue-900/10' : 'bg-blue-50/50',
          border: isDarkMode ? 'border-blue-800/30' : 'border-blue-100',
          text: isDarkMode ? 'text-blue-400' : 'text-blue-600',
          icon: isDarkMode ? 'bg-blue-900/40 text-blue-400' : 'bg-blue-100/50 text-blue-600',
          hover: isDarkMode ? 'hover:border-blue-500/50' : 'hover:border-blue-300',
          badge: 'bg-blue-500'
        };
      case 'Gia dụng':
        return {
          bg: isDarkMode ? 'bg-amber-900/10' : 'bg-amber-50/50',
          border: isDarkMode ? 'border-amber-800/30' : 'border-amber-100',
          text: isDarkMode ? 'text-amber-400' : 'text-amber-600',
          icon: isDarkMode ? 'bg-amber-900/40 text-amber-400' : 'bg-amber-100/50 text-amber-600',
          hover: isDarkMode ? 'hover:border-amber-500/50' : 'hover:border-amber-300',
          badge: 'bg-amber-500'
        };
      case 'Văn phòng phẩm':
        return {
          bg: isDarkMode ? 'bg-emerald-900/10' : 'bg-emerald-50/50',
          border: isDarkMode ? 'border-emerald-800/30' : 'border-emerald-100',
          text: isDarkMode ? 'text-emerald-400' : 'text-emerald-600',
          icon: isDarkMode ? 'bg-emerald-900/40 text-emerald-400' : 'bg-emerald-100/50 text-emerald-600',
          hover: isDarkMode ? 'hover:border-emerald-500/50' : 'hover:border-emerald-300',
          badge: 'bg-emerald-500'
        };
      case 'Thời trang':
        return {
          bg: isDarkMode ? 'bg-rose-900/10' : 'bg-rose-50/50',
          border: isDarkMode ? 'border-rose-800/30' : 'border-rose-100',
          text: isDarkMode ? 'text-rose-400' : 'text-rose-600',
          icon: isDarkMode ? 'bg-rose-900/40 text-rose-400' : 'bg-rose-100/50 text-rose-600',
          hover: isDarkMode ? 'hover:border-rose-500/50' : 'hover:border-rose-300',
          badge: 'bg-rose-500'
        };
      case 'Thực phẩm':
        return {
          bg: isDarkMode ? 'bg-cyan-900/10' : 'bg-cyan-50/50',
          border: isDarkMode ? 'border-cyan-800/30' : 'border-cyan-100',
          text: isDarkMode ? 'text-cyan-400' : 'text-cyan-600',
          icon: isDarkMode ? 'bg-cyan-900/40 text-cyan-400' : 'bg-cyan-100/50 text-cyan-600',
          hover: isDarkMode ? 'hover:border-cyan-500/50' : 'hover:border-cyan-300',
          badge: 'bg-cyan-500'
        };
      default:
        return {
          bg: isDarkMode ? 'bg-slate-900' : 'bg-white',
          border: isDarkMode ? 'border-slate-800' : 'border-slate-100',
          text: isDarkMode ? 'text-slate-400' : 'text-slate-500',
          icon: isDarkMode ? 'bg-slate-800 text-slate-500' : 'bg-slate-50 text-slate-400',
          hover: isDarkMode ? 'hover:border-slate-700' : 'hover:border-slate-200',
          badge: 'bg-slate-500'
        };
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const productData = {
        ...newProduct,
        price: Number(newProduct.price) || 0,
        stock: Number(newProduct.stock) || 0
      };
      const res = await window.fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData)
      });
      if (res.ok) {
        setShowAddProductModal(false);
        setNewProduct({ name: '', price: '' as any, stock: '' as any, category: 'Điện tử' });
        loadAppData();
        alert("Thêm sản phẩm thành công!");
      } else {
        const errorData = await res.json();
        alert("Lỗi khi thêm sản phẩm: " + (errorData.error || res.statusText));
      }
    } catch (error) {
      console.error("Error adding product:", error);
      alert("Lỗi kết nối khi thêm sản phẩm.");
    }
  };

  const handleDeleteProduct = async (id: number) => {
    if (!confirm("Bạn có chắc chắn muốn xóa sản phẩm này?")) return;
    try {
      const res = await window.fetch(`/api/products/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        loadAppData();
        alert("Xóa sản phẩm thành công!");
      }
    } catch (error) {
      console.error("Error deleting product:", error);
    }
  };

  const handleUpdateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    try {
      const productData = {
        ...editingProduct,
        price: Number(editingProduct.price) || 0,
        stock: Number(editingProduct.stock) || 0
      };
      const res = await window.fetch(`/api/products/${editingProduct.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData)
      });
      if (res.ok) {
        setEditingProduct(null);
        loadAppData();
        alert("Cập nhật sản phẩm thành công!");
      } else {
        const errorData = await res.json();
        alert("Lỗi khi cập nhật sản phẩm: " + (errorData.error || res.statusText));
      }
    } catch (error) {
      console.error("Error updating product:", error);
      alert("Lỗi kết nối khi cập nhật sản phẩm.");
    }
  };

  const handleUpdateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCustomer) return;
    try {
      const res = await window.fetch(`/api/customers/${editingCustomer.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingCustomer)
      });
      if (res.ok) {
        setEditingCustomer(null);
        loadAppData();
        alert("Cập nhật khách hàng thành công!");
      }
    } catch (error) {
      console.error("Error updating customer:", error);
      alert("Lỗi khi cập nhật khách hàng.");
    }
  };

  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await window.fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCustomer)
      });
      if (res.ok) {
        setShowAddCustomerModal(false);
        setNewCustomer({ name: '', email: '', phone: '' });
        loadAppData();
        alert("Thêm khách hàng thành công!");
      }
    } catch (error) {
      console.error("Error adding customer:", error);
      alert("Lỗi khi thêm khách hàng.");
    }
  };

  const handleDeleteCustomer = async (id: number) => {
    if (!confirm("Bạn có chắc chắn muốn xóa khách hàng này?")) return;
    try {
      const res = await window.fetch(`/api/customers/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        loadAppData();
        alert("Xóa khách hàng thành công!");
      }
    } catch (error) {
      console.error("Error deleting customer:", error);
    }
  };



  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredOrders = orders.filter(o => {
    const matchesSearch = o.id.toString().includes(searchQuery) || 
                         o.payment_method?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         o.customer_name?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = orderStatusFilter === 'All' || o.status === orderStatusFilter;
    
    const orderDate = new Date(o.created_at);
    const matchesDateStart = !orderDateStart || orderDate >= new Date(orderDateStart);
    const matchesDateEnd = !orderDateEnd || orderDate <= new Date(orderDateEnd + 'T23:59:59');
    
    return matchesSearch && matchesStatus && matchesDateStart && matchesDateEnd;
  });

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.phone.includes(searchQuery) ||
    c.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className={cn(
      "flex h-screen bg-[#F8FAFC] font-sans text-slate-900 transition-colors duration-500",
      isDarkMode && "bg-slate-950 text-slate-100"
    )}>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-slate-200/60 transition-all duration-500 lg:relative lg:translate-x-0",
        !isSidebarOpen && "-translate-x-full",
        isDarkMode && "bg-slate-900 border-slate-800"
      )}>
        <div className="flex flex-col h-full p-8">
          <div className="flex items-center gap-3.5 mb-12 px-2">
            <div className="w-11 h-11 bg-brand-600 rounded-[14px] flex items-center justify-center text-white shadow-lg shadow-brand-200 transform rotate-3 hover:rotate-0 transition-transform duration-300">
              <ShoppingCart size={24} strokeWidth={2.5} />
            </div>
            <div>
              <h1 className={cn("text-xl font-black tracking-tight", isDarkMode ? "text-slate-100" : "text-slate-900")}>SalesPro</h1>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Management</p>
            </div>
          </div>

          <nav className="flex-1 space-y-3">
            <SidebarItem 
              icon={LayoutDashboard} 
              label="Bảng điều khiển" 
              active={activeTab === 'dashboard'} 
              onClick={() => handleTabChange('dashboard')} 
              isDarkMode={isDarkMode}
            />
            <SidebarItem 
              icon={Package} 
              label="Sản phẩm" 
              active={activeTab === 'products'} 
              onClick={() => handleTabChange('products')} 
              isDarkMode={isDarkMode}
            />
            <SidebarItem 
              icon={Users} 
              label="Khách hàng" 
              active={activeTab === 'customers'} 
              onClick={() => handleTabChange('customers')} 
              isDarkMode={isDarkMode}
            />
            <SidebarItem 
              icon={ShoppingCart} 
              label="Bán hàng (POS)" 
              active={activeTab === 'pos'} 
              onClick={() => handleTabChange('pos')} 
              isDarkMode={isDarkMode}
            />
            <SidebarItem 
              icon={History} 
              label="Đơn hàng" 
              active={activeTab === 'orders'} 
              onClick={() => handleTabChange('orders')} 
              isDarkMode={isDarkMode}
            />
            <SidebarItem 
              icon={BarChart2} 
              label="Báo cáo kho" 
              active={activeTab === 'inventory'} 
              onClick={() => handleTabChange('inventory')} 
              isDarkMode={isDarkMode}
            />
            <SidebarItem 
              icon={Settings} 
              label="Cài đặt" 
              active={activeTab === 'settings'} 
              onClick={() => handleTabChange('settings')} 
              isDarkMode={isDarkMode}
            />
          </nav>

          <div className={cn("pt-8 mt-8 border-t", isDarkMode ? "border-slate-800" : "border-slate-100")}>
            <div className={cn("rounded-2xl p-4 mb-6", isDarkMode ? "bg-slate-800" : "bg-slate-50")}>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Hỗ trợ</p>
              <p className={cn("text-xs leading-relaxed", isDarkMode ? "text-slate-400" : "text-slate-600")}>Cần giúp đỡ? Liên hệ đội ngũ kỹ thuật của chúng tôi.</p>
            </div>

          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className={cn(
          "h-20 bg-white/80 backdrop-blur-md border-b border-slate-200/60 flex items-center justify-between px-10 sticky top-0 z-40 transition-colors duration-500",
          isDarkMode && "bg-slate-900/80 border-slate-800"
        )}>
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="lg:hidden p-2.5 hover:bg-slate-100 rounded-xl transition-colors">
            <Menu size={22} />
          </button>
          <div className="flex items-center gap-6">
            <div className="relative hidden md:block group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-500 transition-colors" size={18} />
              <input 
                type="text" 
                placeholder="Tìm kiếm nhanh..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={cn(
                  "pl-12 pr-6 py-2.5 border-2 border-transparent rounded-2xl text-sm font-medium focus:bg-white focus:border-brand-500/20 focus:ring-4 focus:ring-brand-500/5 w-80 transition-all outline-none",
                  isDarkMode ? "bg-slate-800 text-slate-100 placeholder:text-slate-500" : "bg-slate-100/80 text-slate-900"
                )}
              />
            </div>
            <div className="flex items-center gap-3 pl-6 border-l border-slate-200">
              {/* Language Toggle */}
              <div className={cn(
                "flex items-center rounded-xl p-1 gap-1 transition-colors",
                isDarkMode ? "bg-slate-800" : "bg-slate-100"
              )}>
                <button 
                  onClick={() => setLanguage('vi')}
                  className={cn(
                    "px-2 py-1 text-[10px] font-black rounded-lg transition-all",
                    language === 'vi' 
                      ? (isDarkMode ? "bg-slate-700 text-brand-400 shadow-sm" : "bg-white text-brand-600 shadow-sm") 
                      : "text-slate-400 hover:text-slate-600"
                  )}
                >
                  VN
                </button>
                <button 
                  onClick={() => setLanguage('en')}
                  className={cn(
                    "px-2 py-1 text-[10px] font-black rounded-lg transition-all",
                    language === 'en' 
                      ? (isDarkMode ? "bg-slate-700 text-brand-400 shadow-sm" : "bg-white text-brand-600 shadow-sm") 
                      : "text-slate-400 hover:text-slate-600"
                  )}
                >
                  EN
                </button>
              </div>

              {/* Notifications */}
              <div className="relative">
                <button 
                  onClick={() => setShowNotifications(!showNotifications)}
                  className={cn(
                    "p-2.5 rounded-xl transition-all relative",
                    isDarkMode ? "bg-slate-800 text-slate-400 hover:text-brand-400" : "bg-slate-100 text-slate-500 hover:text-brand-600"
                  )}
                >
                  <Bell size={20} />
                  {notifications.length > 0 && (
                    <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white dark:border-slate-900" />
                  )}
                </button>
                
                <AnimatePresence>
                  {showNotifications && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className={cn(
                        "absolute right-0 mt-3 w-80 rounded-3xl border shadow-2xl z-50 overflow-hidden",
                        isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-100"
                      )}
                    >
                      <div className={cn("p-4 border-b flex items-center justify-between", isDarkMode ? "border-slate-800" : "border-slate-100")}>
                        <h4 className={cn("font-black text-xs uppercase tracking-widest", isDarkMode ? "text-slate-400" : "text-slate-500")}>Thông báo</h4>
                        <button onClick={() => setNotifications([])} className="text-[10px] font-black text-rose-500 uppercase tracking-wider hover:underline">Xóa hết</button>
                      </div>
                      <div className="max-h-96 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="p-10 text-center">
                            <Bell className="mx-auto mb-3 opacity-10" size={32} />
                            <p className="text-xs font-bold text-slate-400">Không có thông báo mới</p>
                          </div>
                        ) : (
                          notifications.map((n) => (
                            <div key={n.id} className={cn("p-4 border-b last:border-0 transition-colors", isDarkMode ? "hover:bg-slate-800 border-slate-800" : "hover:bg-slate-50 border-slate-100")}>
                              <div className="flex gap-3">
                                <div className="mt-1">
                                  <AlertTriangle className="text-amber-500" size={16} />
                                </div>
                                <div>
                                  <p className={cn("text-xs font-black", isDarkMode ? "text-slate-100" : "text-slate-900")}>{n.title}</p>
                                  <p className="text-[11px] font-medium text-slate-500 mt-0.5 leading-relaxed">{n.message}</p>
                                  <p className="text-[9px] font-bold text-slate-400 mt-2 uppercase tracking-wider">{new Date(n.timestamp).toLocaleTimeString()}</p>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Dark Mode Toggle */}
              <button 
                onClick={() => setIsDarkMode(!isDarkMode)}
                className={cn(
                  "relative w-12 h-6 rounded-full transition-all duration-300 flex items-center px-1",
                  isDarkMode ? "bg-slate-800" : "bg-brand-100"
                )}
              >
                <motion.div 
                  animate={{ x: isDarkMode ? 24 : 0 }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  className={cn(
                    "w-4 h-4 rounded-full flex items-center justify-center shadow-sm",
                    isDarkMode ? "bg-slate-600 text-yellow-400" : "bg-white text-brand-600"
                  )}
                >
                  {isDarkMode ? <Moon size={10} /> : <Sun size={10} />}
                </motion.div>
              </button>

              <button 
                onClick={loadAppData}
                className="p-2.5 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-xl transition-all mr-2"
                title="Làm mới dữ liệu"
              >
                <RefreshCw size={20} />
              </button>
              <div className="text-right hidden sm:block">
                <p className={cn("text-sm font-bold", isDarkMode ? "text-slate-100" : "text-slate-900")}>{user.username}</p>
                <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">Trực tuyến</p>
              </div>
              {user.avatar ? (
                <img src={user.avatar} className="w-10 h-10 rounded-xl object-cover shadow-md shadow-brand-100 border-2 border-white" />
              ) : (
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 shadow-md shadow-brand-100 border-2 border-white" />
              )}
            </div>
          </div>
        </header>

        {/* Scrollable Area */}
        <div className="flex-1 overflow-y-auto p-10">
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold">Tổng quan</h2>
                  <div className="text-sm text-slate-500">Cập nhật lúc: {new Date().toLocaleTimeString()}</div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <StatCard 
                    title="Tổng doanh thu" 
                    value={formatCurrency(stats?.totalRevenue || 0)} 
                    icon={DollarSign} 
                    color="bg-emerald-500" 
                    isDarkMode={isDarkMode}
                  />
                  <StatCard 
                    title="Đơn hàng" 
                    value={stats?.totalOrders || 0} 
                    icon={ShoppingCart} 
                    color="bg-indigo-500" 
                    isDarkMode={isDarkMode}
                  />
                  <StatCard 
                    title="Sản phẩm" 
                    value={stats?.totalProducts || 0} 
                    icon={PackageCheck} 
                    color="bg-amber-500" 
                    isDarkMode={isDarkMode}
                  />
                </div>

                {/* Low Stock Alerts */}
                <div className={cn(
                  "p-8 rounded-[32px] border transition-all duration-500",
                  isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-100 shadow-sm"
                )}>
                  <div className="flex items-center justify-between mb-6">
                    <h3 className={cn("text-xl font-black", isDarkMode ? "text-slate-100" : "text-slate-900")}>Cảnh báo tồn kho thấp</h3>
                    <PackageCheck className="text-amber-500" size={24} />
                  </div>
                  <div className="space-y-4">
                    {products.filter(p => p.stock <= 5).length > 0 ? (
                      products.filter(p => p.stock <= 5).map(product => (
                        <div key={product.id} className={cn(
                          "flex items-center justify-between p-4 rounded-2xl border transition-colors",
                          isDarkMode ? "bg-amber-900/20 border-amber-900/30" : "bg-amber-50 border-amber-100"
                        )}>
                          <div className="flex items-center gap-4">
                            <div className={cn(
                              "w-10 h-10 rounded-xl flex items-center justify-center font-bold shadow-sm",
                              isDarkMode ? "bg-slate-800 text-amber-400" : "bg-white text-amber-600"
                            )}>
                              {product.name.charAt(0)}
                            </div>
                            <div>
                              <p className={cn("font-bold", isDarkMode ? "text-slate-100" : "text-slate-900")}>{product.name}</p>
                              <p className={cn("text-xs font-bold uppercase tracking-wider", isDarkMode ? "text-amber-400" : "text-amber-600")}>Chỉ còn {product.stock} sản phẩm</p>
                            </div>
                          </div>
                          <button 
                            onClick={() => setActiveTab('products')}
                            className={cn("font-black text-sm hover:underline", isDarkMode ? "text-amber-400" : "text-amber-700")}
                          >
                            Nhập hàng ngay
                          </button>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8 text-slate-400 font-medium">
                        Tất cả sản phẩm đều đủ hàng.
                      </div>
                    )}
                  </div>
                </div>

                <div className={cn(
                  "p-6 rounded-2xl border transition-all duration-500",
                  isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-100 shadow-sm"
                )}>
                  <h3 className={cn("text-lg font-bold mb-6", isDarkMode ? "text-slate-100" : "text-slate-900")}>Doanh thu 7 ngày qua</h3>
                  <div className="h-80 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={stats?.salesByDay || []}>
                        <defs>
                          <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1}/>
                            <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? "#1e293b" : "#f1f5f9"} />
                        <XAxis 
                          dataKey="date" 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{ fill: isDarkMode ? '#94a3b8' : '#64748b', fontSize: 12 }}
                          dy={10}
                        />
                        <YAxis 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{ fill: isDarkMode ? '#94a3b8' : '#64748b', fontSize: 12 }}
                          tickFormatter={(val) => `${val/1000}k`}
                        />
                        <Tooltip 
                          contentStyle={{ 
                            borderRadius: '12px', 
                            border: 'none', 
                            boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                            backgroundColor: isDarkMode ? '#0f172a' : '#ffffff',
                            color: isDarkMode ? '#f8fafc' : '#0f172a'
                          }}
                          itemStyle={{ color: isDarkMode ? '#f8fafc' : '#0f172a' }}
                          formatter={(val: number) => [formatCurrency(val), 'Doanh thu']}
                        />
                        <Area 
                          type="monotone" 
                          dataKey="amount" 
                          stroke="#4f46e5" 
                          strokeWidth={3}
                          fillOpacity={1} 
                          fill="url(#colorAmount)" 
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'products' && (
              <motion.div
                key="products"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h2 className={cn("text-2xl font-bold", isDarkMode ? "text-slate-100" : "text-slate-900")}>Quản lý sản phẩm</h2>
                  <button 
                    onClick={() => setShowAddProductModal(true)}
                    className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-xl font-medium hover:bg-indigo-700 transition-colors"
                  >
                    <Plus size={20} />
                    Thêm sản phẩm
                  </button>
                </div>

                <div className={cn(
                  "rounded-2xl border overflow-hidden transition-all duration-500",
                  isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-100 shadow-sm"
                )}>
                  <table className="w-full text-left">
                    <thead className={cn(
                      "border-b transition-colors",
                      isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"
                    )}>
                      <tr>
                        <th className={cn("px-6 py-4 text-sm font-semibold", isDarkMode ? "text-slate-300" : "text-slate-600")}>Tên sản phẩm</th>
                        <th className={cn("px-6 py-4 text-sm font-semibold", isDarkMode ? "text-slate-300" : "text-slate-600")}>Danh mục</th>
                        <th className={cn("px-6 py-4 text-sm font-semibold", isDarkMode ? "text-slate-300" : "text-slate-600")}>Giá</th>
                        <th className={cn("px-6 py-4 text-sm font-semibold", isDarkMode ? "text-slate-300" : "text-slate-600")}>Tồn kho</th>
                        <th className={cn("px-6 py-4 text-sm font-semibold text-right", isDarkMode ? "text-slate-300" : "text-slate-600")}>Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className={cn("divide-y", isDarkMode ? "divide-slate-800" : "divide-slate-100")}>
                      {filteredProducts.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-6 py-10 text-center text-slate-400 font-medium">
                            Không tìm thấy sản phẩm nào.
                          </td>
                        </tr>
                      ) : (
                        filteredProducts.map((product) => (
                          <tr key={product.id} className={cn(
                            "transition-colors",
                            isDarkMode ? "hover:bg-slate-800/50" : "hover:bg-slate-50"
                          )}>
                          <td className={cn("px-6 py-4 font-medium", isDarkMode ? "text-slate-200" : "text-slate-900")}>{product.name}</td>
                          <td className={cn("px-6 py-4", isDarkMode ? "text-slate-400" : "text-slate-500")}>{product.category}</td>
                          <td className={cn("px-6 py-4", isDarkMode ? "text-slate-200" : "text-slate-900")}>{formatCurrency(product.price)}</td>
                          <td className="px-6 py-4">
                            <span className={cn(
                              "px-2 py-1 rounded-full text-xs font-medium",
                              product.stock > 10 
                                ? (isDarkMode ? "bg-emerald-900/30 text-emerald-400" : "bg-emerald-100 text-emerald-700") 
                                : (isDarkMode ? "bg-amber-900/30 text-amber-400" : "bg-amber-100 text-amber-700")
                            )}>
                              {product.stock} đơn vị
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right space-x-2">
                            <button 
                              onClick={() => setEditingProduct(product)}
                              className={cn("p-2 transition-colors", isDarkMode ? "text-slate-500 hover:text-indigo-400" : "text-slate-400 hover:text-indigo-600")}
                            >
                              <Edit size={18} />
                            </button>
                            <button 
                              onClick={() => handleDeleteProduct(product.id)}
                              className={cn("p-2 transition-colors", isDarkMode ? "text-slate-500 hover:text-rose-400" : "text-slate-400 hover:text-rose-600")}
                            >
                              <Trash2 size={18} />
                            </button>
                          </td>
                        </tr>
                      )))}
                    </tbody>
                  </table>
                </div>

                {/* Add Product Modal */}
                <AnimatePresence>
                  {showAddProductModal && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowAddProductModal(false)}
                        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
                      />
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className={cn(
                          "relative w-full max-w-md rounded-[32px] shadow-2xl overflow-hidden transition-all duration-500",
                          isDarkMode ? "bg-slate-900 border border-slate-800" : "bg-white"
                        )}
                      >
                        <div className={cn("p-8 border-b flex items-center justify-between", isDarkMode ? "border-slate-800" : "border-slate-100")}>
                          <h3 className={cn("text-2xl font-black", isDarkMode ? "text-slate-100" : "text-slate-900")}>Thêm sản phẩm</h3>
                          <button 
                            onClick={() => setShowAddProductModal(false)}
                            className={cn("p-2 rounded-xl transition-all", isDarkMode ? "hover:bg-slate-800 text-slate-400" : "hover:bg-slate-100 text-slate-500")}
                          >
                            <X size={24} />
                          </button>
                        </div>
                        
                        <form onSubmit={handleAddProduct} className="p-8 space-y-6">
                          <div className="space-y-2">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Tên sản phẩm</label>
                            <input 
                              type="text" 
                              required
                              value={newProduct.name}
                              onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                              className={cn(
                                "w-full px-5 py-4 border-2 border-transparent rounded-2xl focus:border-brand-500/20 focus:ring-4 focus:ring-brand-500/5 outline-none transition-all font-bold",
                                isDarkMode ? "bg-slate-800 text-slate-100 focus:bg-slate-800" : "bg-slate-50 text-slate-900 focus:bg-white"
                              )}
                              placeholder="Nhập tên sản phẩm"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Giá bán</label>
                              <input 
                                type="number" 
                                required
                                value={newProduct.price}
                                onChange={(e) => {
                                  setNewProduct({ ...newProduct, price: e.target.value });
                                }}
                                className={cn(
                                  "w-full px-5 py-4 border-2 border-transparent rounded-2xl focus:border-brand-500/20 focus:ring-4 focus:ring-brand-500/5 outline-none transition-all font-bold",
                                  isDarkMode ? "bg-slate-800 text-slate-100 focus:bg-slate-800" : "bg-slate-50 text-slate-900 focus:bg-white"
                                )}
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Số lượng</label>
                              <input 
                                type="number" 
                                required
                                value={newProduct.stock}
                                onChange={(e) => {
                                  setNewProduct({ ...newProduct, stock: e.target.value });
                                }}
                                className={cn(
                                  "w-full px-5 py-4 border-2 border-transparent rounded-2xl focus:border-brand-500/20 focus:ring-4 focus:ring-brand-500/5 outline-none transition-all font-bold",
                                  isDarkMode ? "bg-slate-800 text-slate-100 focus:bg-slate-800" : "bg-slate-50 text-slate-900 focus:bg-white"
                                )}
                              />
                            </div>
                          </div>

                          <div className="space-y-2">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Danh mục</label>
                            <select 
                              value={newProduct.category}
                              onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                              className={cn(
                                "w-full px-5 py-4 border-2 border-transparent rounded-2xl focus:border-brand-500/20 focus:ring-4 focus:ring-brand-500/5 outline-none transition-all font-bold appearance-none",
                                isDarkMode ? "bg-slate-800 text-slate-100 focus:bg-slate-800" : "bg-slate-50 text-slate-900 focus:bg-white"
                              )}
                            >
                              <option value="Điện tử">Điện tử</option>
                              <option value="Gia dụng">Gia dụng</option>
                              <option value="Văn phòng phẩm">Văn phòng phẩm</option>
                              <option value="Thời trang">Thời trang</option>
                              <option value="Thực phẩm">Thực phẩm</option>
                            </select>
                          </div>

                          <button 
                            type="submit"
                            className="w-full py-4 bg-brand-600 text-white rounded-2xl font-black shadow-lg shadow-brand-200 hover:bg-brand-700 transition-all active:scale-[0.98]"
                          >
                            Lưu sản phẩm
                          </button>
                        </form>
                      </motion.div>
                    </div>
                  )}
                </AnimatePresence>

                {/* Edit Product Modal */}
                <AnimatePresence>
                  {editingProduct && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setEditingProduct(null)}
                        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
                      />
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className={cn(
                          "relative w-full max-w-md rounded-[32px] shadow-2xl overflow-hidden transition-all duration-500",
                          isDarkMode ? "bg-slate-900 border border-slate-800" : "bg-white"
                        )}
                      >
                        <div className={cn("p-8 border-b flex items-center justify-between", isDarkMode ? "border-slate-800" : "border-slate-100")}>
                          <h3 className={cn("text-2xl font-black", isDarkMode ? "text-slate-100" : "text-slate-900")}>Sửa sản phẩm</h3>
                          <button 
                            onClick={() => setEditingProduct(null)}
                            className={cn("p-2 rounded-xl transition-all", isDarkMode ? "hover:bg-slate-800 text-slate-400" : "hover:bg-slate-100 text-slate-500")}
                          >
                            <X size={24} />
                          </button>
                        </div>
                        
                        <form onSubmit={handleUpdateProduct} className="p-8 space-y-6">
                          <div className="space-y-2">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Tên sản phẩm</label>
                            <input 
                              type="text" 
                              required
                              value={editingProduct.name}
                              onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                              className={cn(
                                "w-full px-5 py-4 border-2 border-transparent rounded-2xl focus:border-brand-500/20 focus:ring-4 focus:ring-brand-500/5 outline-none transition-all font-bold",
                                isDarkMode ? "bg-slate-800 text-slate-100 focus:bg-slate-800" : "bg-slate-50 text-slate-900 focus:bg-white"
                              )}
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Giá bán</label>
                              <input 
                                type="number" 
                                required
                                value={editingProduct.price}
                                onChange={(e) => {
                                  setEditingProduct({ ...editingProduct, price: e.target.value as any });
                                }}
                                className={cn(
                                  "w-full px-5 py-4 border-2 border-transparent rounded-2xl focus:border-brand-500/20 focus:ring-4 focus:ring-brand-500/5 outline-none transition-all font-bold",
                                  isDarkMode ? "bg-slate-800 text-slate-100 focus:bg-slate-800" : "bg-slate-50 text-slate-900 focus:bg-white"
                                )}
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Số lượng</label>
                              <input 
                                type="number" 
                                required
                                value={editingProduct.stock}
                                onChange={(e) => {
                                  setEditingProduct({ ...editingProduct, stock: e.target.value as any });
                                }}
                                className={cn(
                                  "w-full px-5 py-4 border-2 border-transparent rounded-2xl focus:border-brand-500/20 focus:ring-4 focus:ring-brand-500/5 outline-none transition-all font-bold",
                                  isDarkMode ? "bg-slate-800 text-slate-100 focus:bg-slate-800" : "bg-slate-50 text-slate-900 focus:bg-white"
                                )}
                              />
                            </div>
                          </div>

                          <div className="space-y-2">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Danh mục</label>
                            <select 
                              value={editingProduct.category}
                              onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                              className={cn(
                                "w-full px-5 py-4 border-2 border-transparent rounded-2xl focus:border-brand-500/20 focus:ring-4 focus:ring-brand-500/5 outline-none transition-all font-bold appearance-none",
                                isDarkMode ? "bg-slate-800 text-slate-100 focus:bg-slate-800" : "bg-slate-50 text-slate-900 focus:bg-white"
                              )}
                            >
                              <option value="Điện tử">Điện tử</option>
                              <option value="Gia dụng">Gia dụng</option>
                              <option value="Văn phòng phẩm">Văn phòng phẩm</option>
                              <option value="Thời trang">Thời trang</option>
                              <option value="Thực phẩm">Thực phẩm</option>
                            </select>
                          </div>

                          <button 
                            type="submit"
                            className="w-full py-4 bg-brand-600 text-white rounded-2xl font-black shadow-lg shadow-brand-200 hover:bg-brand-700 transition-all active:scale-[0.98]"
                          >
                            Cập nhật sản phẩm
                          </button>
                        </form>
                      </motion.div>
                    </div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}

            {activeTab === 'pos' && (
              <motion.div
                key="pos"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-full"
              >
                {/* Product Grid */}
                <div className="lg:col-span-2 space-y-8">
                  {/* Best Sellers Section */}
                  {bestSellers.length > 0 && !searchQuery && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-2">
                        <TrendingUp size={20} className="text-amber-500" />
                        <h3 className={cn("text-lg font-black uppercase tracking-wider", isDarkMode ? "text-slate-400" : "text-slate-500")}>Sản phẩm bán chạy</h3>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {bestSellers.map((product) => {
                          const colors = getCategoryColor(product.category);
                          return (
                            <div
                              key={`best-${product.id}`}
                              className={cn(
                                "relative p-4 border rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 group overflow-hidden",
                                colors.bg,
                                colors.border,
                                colors.hover
                              )}
                            >
                              <div className="absolute top-0 right-0 p-2">
                                <div className={cn("text-white text-[10px] font-black px-2 py-1 rounded-full shadow-lg", colors.badge)}>HOT</div>
                              </div>
                              <div className={cn(
                                "w-full aspect-square rounded-2xl mb-4 flex items-center justify-center transition-transform group-hover:scale-110 duration-500 shadow-inner",
                                colors.icon
                              )}>
                                <Package size={40} />
                              </div>
                              <h4 className={cn("font-black text-sm mb-1 truncate", isDarkMode ? "text-slate-100" : "text-slate-900")}>{product.name}</h4>
                              <p className={cn("text-[10px] font-black uppercase tracking-wider mb-3", colors.text)}>{product.category}</p>
                              <div className="flex items-center justify-between">
                                <p className={cn("text-base font-black", colors.text)}>{formatCurrency(product.price)}</p>
                                <button
                                  onClick={() => addToCart(product)}
                                  className={cn(
                                    "p-2 text-white rounded-xl shadow-lg transition-all active:scale-90",
                                    colors.badge
                                  )}
                                  title="Thêm nhanh"
                                >
                                  <Plus size={18} strokeWidth={3} />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                    <h2 className={cn("text-2xl font-black", isDarkMode ? "text-slate-100" : "text-slate-900")}>Tất cả sản phẩm</h2>
                    <div className="relative group">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input 
                        type="text" 
                        placeholder="Tìm sản phẩm..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onFocus={() => setShowHistory(true)}
                        onBlur={() => setTimeout(() => setShowHistory(false), 200)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            addToSearchHistory(searchQuery);
                          }
                        }}
                        className={cn(
                          "pl-12 pr-6 py-3 border-2 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-brand-500/5 focus:border-brand-500/20 w-72 transition-all outline-none",
                          isDarkMode ? "bg-slate-900 border-slate-800 text-slate-100" : "bg-white border-slate-200 text-slate-900"
                        )}
                      />
                      
                      {/* Search History Dropdown */}
                      <AnimatePresence>
                        {showHistory && searchHistory.length > 0 && (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 10 }}
                            className={cn(
                              "absolute top-full left-0 right-0 mt-2 p-2 rounded-2xl border shadow-xl z-50",
                              isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-100"
                            )}
                          >
                            <div className="flex items-center justify-between px-3 py-2 mb-1">
                              <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Tìm kiếm gần đây</span>
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  clearSearchHistory();
                                }}
                                className="text-slate-400 hover:text-rose-500 transition-colors"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                            <div className="space-y-1">
                              {searchHistory.map((item, index) => (
                                <button
                                  key={index}
                                  onClick={() => {
                                    setSearchQuery(item);
                                    setShowHistory(false);
                                  }}
                                  className={cn(
                                    "w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-bold transition-all text-left",
                                    isDarkMode ? "hover:bg-slate-800 text-slate-300" : "hover:bg-slate-50 text-slate-600"
                                  )}
                                >
                                  <History size={14} className="text-slate-400" />
                                  {item}
                                </button>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {filteredProducts.length === 0 ? (
                      <div className={cn(
                        "col-span-full py-20 text-center font-medium rounded-3xl border-2 border-dashed transition-all",
                        isDarkMode ? "bg-slate-900 border-slate-800 text-slate-500" : "bg-white border-slate-100 text-slate-400"
                      )}>
                        <Package size={48} className="mx-auto mb-4 opacity-20" />
                        <p>Không tìm thấy sản phẩm nào phù hợp.</p>
                      </div>
                    ) : (
                      filteredProducts.map((product) => {
                        const colors = getCategoryColor(product.category);
                        return (
                          <div
                            key={product.id}
                            className={cn(
                              "p-4 border rounded-3xl shadow-sm hover:shadow-lg transition-all duration-300 group",
                              colors.bg,
                              colors.border,
                              colors.hover
                            )}
                          >
                            <div className={cn(
                              "w-full aspect-square rounded-2xl mb-4 flex items-center justify-center transition-transform group-hover:scale-105 duration-500 shadow-inner",
                              colors.icon
                            )}>
                              <Package size={32} />
                            </div>
                            <h4 className={cn("font-bold text-sm mb-1 truncate", isDarkMode ? "text-slate-100" : "text-slate-900")}>{product.name}</h4>
                            <p className={cn("text-[10px] font-black uppercase tracking-wider mb-3", colors.text)}>{product.category}</p>
                            <div className="flex items-center justify-between">
                              <p className={cn("text-sm font-black", colors.text)}>{formatCurrency(product.price)}</p>
                              <button
                                onClick={() => addToCart(product)}
                                className={cn(
                                  "p-2 rounded-xl transition-all active:scale-90 text-white shadow-md",
                                  colors.badge
                                )}
                                title="Thêm nhanh"
                              >
                                <Plus size={16} strokeWidth={3} />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Cart */}
                <div className={cn(
                  "border rounded-2xl shadow-lg flex flex-col overflow-hidden transition-all duration-500",
                  isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"
                )}>
                  <div className={cn("p-6 border-b", isDarkMode ? "border-slate-800" : "border-slate-100")}>
                    <h3 className={cn("text-lg font-bold", isDarkMode ? "text-slate-100" : "text-slate-900")}>Giỏ hàng</h3>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    {cart.length === 0 ? (
                      <div className="text-center py-10 text-slate-400">
                        <ShoppingCart size={48} className="mx-auto mb-4 opacity-20" />
                        <p>Chưa có sản phẩm nào</p>
                      </div>
                    ) : (
                      cart.map((item) => (
                        <div key={item.product_id} className="flex items-center justify-between">
                          <div>
                            <h5 className={cn("font-medium", isDarkMode ? "text-slate-200" : "text-slate-900")}>{item.name}</h5>
                            <p className={cn("text-xs", isDarkMode ? "text-slate-500" : "text-slate-500")}>{item.quantity} x {formatCurrency(item.price)}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className={cn("font-bold", isDarkMode ? "text-slate-100" : "text-slate-900")}>{formatCurrency(item.price * item.quantity)}</span>
                            <button 
                              onClick={() => removeFromCart(item.product_id)}
                              className="text-slate-300 hover:text-rose-500 transition-colors"
                            >
                              <X size={16} />
                            </button>
                          </div>
                        </div>
                      )))}
                    </div>

                  <div className={cn("p-6 border-t space-y-4 transition-colors", isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100")}>
                    <div className="space-y-4 mb-2">
                      <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Khách hàng</label>
                      <select 
                        value={selectedCustomer || ''}
                        onChange={(e) => setSelectedCustomer(e.target.value ? Number(e.target.value) : null)}
                        className={cn(
                          "w-full px-4 py-3 border rounded-xl focus:border-indigo-500 outline-none transition-all font-bold appearance-none",
                          isDarkMode ? "bg-slate-900 border-slate-700 text-slate-100" : "bg-white border-slate-200 text-slate-900"
                        )}
                      >
                        <option value="">Khách vãng lai</option>
                        {customers.map(c => (
                          <option key={c.id} value={c.id}>{c.name} - {c.phone}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-4 mb-2">
                      <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Thanh toán</label>
                      <div className="grid grid-cols-2 gap-2">
                        {['Tiền mặt', 'Chuyển khoản', 'Thẻ tín dụng', 'Ví điện tử'].map(method => (
                          <button
                            key={method}
                            onClick={() => setPaymentMethod(method)}
                            className={cn(
                              "py-2.5 rounded-xl font-bold text-[10px] transition-all border-2 uppercase tracking-wider",
                              paymentMethod === method 
                                ? (isDarkMode ? "bg-indigo-900/40 border-indigo-500 text-indigo-400 shadow-sm" : "bg-indigo-50 border-indigo-500 text-indigo-600 shadow-sm") 
                                : (isDarkMode ? "bg-slate-900 border-slate-700 text-slate-500 hover:border-slate-600" : "bg-white border-slate-100 text-slate-500 hover:border-slate-200")
                            )}
                          >
                            {method}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-4 mb-2">
                      <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Mã giảm giá</label>
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          placeholder="Nhập mã..." 
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                          className={cn(
                            "flex-1 px-4 py-3 border rounded-xl focus:border-indigo-500 outline-none transition-all font-bold",
                            isDarkMode ? "bg-slate-900 border-slate-700 text-slate-100" : "bg-white border-slate-200 text-slate-900"
                          )}
                        />
                        <button 
                          onClick={handleApplyCoupon}
                          className={cn(
                            "px-4 rounded-xl font-bold transition-all",
                            isDarkMode ? "bg-slate-800 text-slate-300 hover:bg-slate-700" : "bg-slate-200 text-slate-700 hover:bg-slate-300"
                          )}
                        >
                          Áp dụng
                        </button>
                      </div>
                      {appliedCoupon && (
                        <div className="flex items-center justify-between text-xs font-bold text-emerald-600 bg-emerald-50 p-2 rounded-lg border border-emerald-100">
                          <span>Đã áp dụng: {appliedCoupon.code}</span>
                          <button onClick={() => { setAppliedCoupon(null); setDiscountAmount(0); setCouponCode(''); }} className="text-emerald-800 hover:underline">Gỡ bỏ</button>
                        </div>
                      )}
                    </div>

                    <div className="space-y-2 pt-2">
                      <div className={cn("flex items-center justify-between text-sm font-bold", isDarkMode ? "text-slate-400" : "text-slate-500")}>
                        <span>Tạm tính</span>
                        <span>{formatCurrency(cart.reduce((sum, item) => sum + (item.price * item.quantity), 0))}</span>
                      </div>
                      {discountAmount > 0 && (
                        <div className="flex items-center justify-between text-sm font-bold text-emerald-600">
                          <span>Giảm giá</span>
                          <span>-{formatCurrency(discountAmount)}</span>
                        </div>
                      )}
                      <div className={cn("flex items-center justify-between text-lg font-bold pt-2 border-t", isDarkMode ? "text-slate-100 border-slate-800" : "text-slate-900 border-slate-200")}>
                        <span>Tổng cộng</span>
                        <span className={cn(isDarkMode ? "text-indigo-400" : "text-indigo-600")}>
                          {formatCurrency(cart.reduce((sum, item) => sum + (item.price * item.quantity), 0) - discountAmount)}
                        </span>
                      </div>
                    </div>
                    <button 
                      onClick={handleCheckout}
                      disabled={cart.length === 0 || isProcessing}
                      className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-200 flex items-center justify-center gap-2"
                    >
                      {isProcessing ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Đang xử lý...
                        </>
                      ) : (
                        "Thanh toán"
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'customers' && (
              <motion.div
                key="customers"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                <div className="flex items-center justify-between">
                  <h2 className={cn("text-2xl font-bold", isDarkMode ? "text-slate-100" : "text-slate-900")}>Quản lý khách hàng</h2>
                  <button 
                    onClick={() => setShowAddCustomerModal(true)}
                    className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-black flex items-center gap-2 shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-[0.95]"
                  >
                    <Plus size={20} strokeWidth={3} />
                    <span>Thêm khách hàng</span>
                  </button>
                </div>

                <div className={cn(
                  "rounded-[32px] border overflow-hidden transition-all duration-500",
                  isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200/60 shadow-sm"
                )}>
                  <table className="w-full text-left">
                    <thead className={cn(
                      "border-b transition-colors",
                      isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50/50 border-slate-100"
                    )}>
                      <tr>
                        <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Tên khách hàng</th>
                        <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Số điện thoại</th>
                        <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Email</th>
                        <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Ngày tham gia</th>
                        <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className={cn("divide-y", isDarkMode ? "divide-slate-800" : "divide-slate-100")}>
                      {filteredCustomers.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-8 py-10 text-center text-slate-400 font-medium">
                            Không tìm thấy khách hàng nào.
                          </td>
                        </tr>
                      ) : (
                        filteredCustomers.map((customer) => (
                          <tr key={customer.id} className={cn(
                            "transition-colors group",
                            isDarkMode ? "hover:bg-slate-800/50" : "hover:bg-slate-50/50"
                          )}>
                          <td className="px-8 py-5">
                            <div className="flex items-center gap-4">
                              <div className={cn(
                                "w-10 h-10 rounded-xl flex items-center justify-center font-black",
                                isDarkMode ? "bg-indigo-900/30 text-indigo-400" : "bg-indigo-50 text-indigo-600"
                              )}>
                                {customer.name.charAt(0)}
                              </div>
                              <span className={cn("font-bold", isDarkMode ? "text-slate-200" : "text-slate-900")}>{customer.name}</span>
                            </div>
                          </td>
                          <td className={cn("px-8 py-5 font-bold", isDarkMode ? "text-slate-400" : "text-slate-600")}>{customer.phone}</td>
                          <td className={cn("px-8 py-5 font-medium", isDarkMode ? "text-slate-500" : "text-slate-500")}>{customer.email || 'N/A'}</td>
                          <td className={cn("px-8 py-5 font-medium", isDarkMode ? "text-slate-500" : "text-slate-500")}>{new Date(customer.created_at).toLocaleDateString('vi-VN')}</td>
                          <td className="px-8 py-5 text-right">
                            <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button 
                                onClick={() => setEditingCustomer(customer)}
                                className={cn("p-2 rounded-xl transition-all", isDarkMode ? "text-slate-500 hover:text-indigo-400 hover:bg-slate-800" : "text-slate-400 hover:text-indigo-600 hover:bg-indigo-50")}
                              >
                                <Edit size={18} />
                              </button>
                              <button 
                                onClick={() => handleDeleteCustomer(customer.id)}
                                className={cn("p-2 rounded-xl transition-all", isDarkMode ? "text-slate-500 hover:text-rose-400 hover:bg-slate-800" : "text-slate-400 hover:text-rose-600 hover:bg-rose-50")}
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      )))}
                    </tbody>
                  </table>
                </div>

                {/* Add Customer Modal */}
                <AnimatePresence>
                  {showAddCustomerModal && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowAddCustomerModal(false)}
                        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
                      />
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className={cn(
                          "relative w-full max-w-md rounded-[32px] shadow-2xl overflow-hidden transition-all duration-500",
                          isDarkMode ? "bg-slate-900 border border-slate-800" : "bg-white"
                        )}
                      >
                        <div className={cn("p-8 border-b flex items-center justify-between", isDarkMode ? "border-slate-800" : "border-slate-100")}>
                          <h3 className={cn("text-2xl font-black", isDarkMode ? "text-slate-100" : "text-slate-900")}>Thêm khách hàng</h3>
                          <button 
                            onClick={() => setShowAddCustomerModal(false)}
                            className={cn("p-2 rounded-xl transition-all", isDarkMode ? "hover:bg-slate-800 text-slate-400" : "hover:bg-slate-100 text-slate-500")}
                          >
                            <X size={24} />
                          </button>
                        </div>
                        
                        <form onSubmit={handleAddCustomer} className="p-8 space-y-6">
                          <div className="space-y-2">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Tên khách hàng</label>
                            <input 
                              type="text" 
                              required
                              value={newCustomer.name}
                              onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
                              className={cn(
                                "w-full px-5 py-4 border-2 border-transparent rounded-2xl focus:border-brand-500/20 focus:ring-4 focus:ring-brand-500/5 outline-none transition-all font-bold",
                                isDarkMode ? "bg-slate-800 text-slate-100 focus:bg-slate-800" : "bg-slate-50 text-slate-900 focus:bg-white"
                              )}
                              placeholder="Nhập tên khách hàng"
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Email</label>
                            <input 
                              type="email" 
                              value={newCustomer.email}
                              onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })}
                              className={cn(
                                "w-full px-5 py-4 border-2 border-transparent rounded-2xl focus:border-brand-500/20 focus:ring-4 focus:ring-brand-500/5 outline-none transition-all font-bold",
                                isDarkMode ? "bg-slate-800 text-slate-100 focus:bg-slate-800" : "bg-slate-50 text-slate-900 focus:bg-white"
                              )}
                              placeholder="Nhập email"
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Số điện thoại</label>
                            <input 
                              type="text" 
                              required
                              value={newCustomer.phone}
                              onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
                              className={cn(
                                "w-full px-5 py-4 border-2 border-transparent rounded-2xl focus:border-brand-500/20 focus:ring-4 focus:ring-brand-500/5 outline-none transition-all font-bold",
                                isDarkMode ? "bg-slate-800 text-slate-100 focus:bg-slate-800" : "bg-slate-50 text-slate-900 focus:bg-white"
                              )}
                              placeholder="Nhập số điện thoại"
                            />
                          </div>

                          <button 
                            type="submit"
                            className="w-full py-4 bg-brand-600 text-white rounded-2xl font-black shadow-lg shadow-brand-200 hover:bg-brand-700 transition-all active:scale-[0.98]"
                          >
                            Lưu khách hàng
                          </button>
                        </form>
                      </motion.div>
                    </div>
                  )}
                </AnimatePresence>

                {/* Edit Customer Modal */}
                <AnimatePresence>
                  {editingCustomer && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setEditingCustomer(null)}
                        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
                      />
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className={cn(
                          "relative w-full max-w-md rounded-[32px] shadow-2xl overflow-hidden transition-all duration-500",
                          isDarkMode ? "bg-slate-900 border border-slate-800" : "bg-white"
                        )}
                      >
                        <div className={cn("p-8 border-b flex items-center justify-between", isDarkMode ? "border-slate-800" : "border-slate-100")}>
                          <h3 className={cn("text-2xl font-black", isDarkMode ? "text-slate-100" : "text-slate-900")}>Sửa khách hàng</h3>
                          <button 
                            onClick={() => setEditingCustomer(null)}
                            className={cn("p-2 rounded-xl transition-all", isDarkMode ? "hover:bg-slate-800 text-slate-400" : "hover:bg-slate-100 text-slate-500")}
                          >
                            <X size={24} />
                          </button>
                        </div>
                        
                        <form onSubmit={handleUpdateCustomer} className="p-8 space-y-6">
                          <div className="space-y-2">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Tên khách hàng</label>
                            <input 
                              type="text" 
                              required
                              value={editingCustomer.name}
                              onChange={(e) => setEditingCustomer({ ...editingCustomer, name: e.target.value })}
                              className={cn(
                                "w-full px-5 py-4 border-2 border-transparent rounded-2xl focus:border-brand-500/20 focus:ring-4 focus:ring-brand-500/5 outline-none transition-all font-bold",
                                isDarkMode ? "bg-slate-800 text-slate-100 focus:bg-slate-800" : "bg-slate-50 text-slate-900 focus:bg-white"
                              )}
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Email</label>
                            <input 
                              type="email" 
                              value={editingCustomer.email || ''}
                              onChange={(e) => setEditingCustomer({ ...editingCustomer, email: e.target.value })}
                              className={cn(
                                "w-full px-5 py-4 border-2 border-transparent rounded-2xl focus:border-brand-500/20 focus:ring-4 focus:ring-brand-500/5 outline-none transition-all font-bold",
                                isDarkMode ? "bg-slate-800 text-slate-100 focus:bg-slate-800" : "bg-slate-50 text-slate-900 focus:bg-white"
                              )}
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Số điện thoại</label>
                            <input 
                              type="text" 
                              required
                              value={editingCustomer.phone}
                              onChange={(e) => setEditingCustomer({ ...editingCustomer, phone: e.target.value })}
                              className={cn(
                                "w-full px-5 py-4 border-2 border-transparent rounded-2xl focus:border-brand-500/20 focus:ring-4 focus:ring-brand-500/5 outline-none transition-all font-bold",
                                isDarkMode ? "bg-slate-800 text-slate-100 focus:bg-slate-800" : "bg-slate-50 text-slate-900 focus:bg-white"
                              )}
                            />
                          </div>

                          <button 
                            type="submit"
                            className="w-full py-4 bg-brand-600 text-white rounded-2xl font-black shadow-lg shadow-brand-200 hover:bg-brand-700 transition-all active:scale-[0.98]"
                          >
                            Cập nhật khách hàng
                          </button>
                        </form>
                      </motion.div>
                    </div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
            {activeTab === 'orders' && (
              <motion.div
                key="orders"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h2 className={cn("text-2xl font-bold", isDarkMode ? "text-slate-100" : "text-slate-900")}>Lịch sử đơn hàng</h2>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Trạng thái</label>
                      <select 
                        value={orderStatusFilter}
                        onChange={(e) => setOrderStatusFilter(e.target.value)}
                        className={cn(
                          "px-3 py-2 border rounded-xl text-xs font-bold focus:ring-2 focus:ring-brand-500 outline-none transition-all",
                          isDarkMode ? "bg-slate-900 border-slate-800 text-slate-100" : "bg-white border-slate-200 text-slate-900"
                        )}
                      >
                        <option value="All">Tất cả</option>
                        <option value="Chờ xử lý">Chờ xử lý</option>
                        <option value="Hoàn thành">Hoàn thành</option>
                        <option value="Đã hủy">Đã hủy</option>
                      </select>
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Từ ngày</label>
                      <input 
                        type="date" 
                        value={orderDateStart}
                        onChange={(e) => setOrderDateStart(e.target.value)}
                        className={cn(
                          "px-3 py-2 border rounded-xl text-xs font-bold focus:ring-2 focus:ring-brand-500 outline-none transition-all",
                          isDarkMode ? "bg-slate-900 border-slate-800 text-slate-100" : "bg-white border-slate-200 text-slate-900"
                        )}
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Đến ngày</label>
                      <input 
                        type="date" 
                        value={orderDateEnd}
                        onChange={(e) => setOrderDateEnd(e.target.value)}
                        className={cn(
                          "px-3 py-2 border rounded-xl text-xs font-bold focus:ring-2 focus:ring-brand-500 outline-none transition-all",
                          isDarkMode ? "bg-slate-900 border-slate-800 text-slate-100" : "bg-white border-slate-200 text-slate-900"
                        )}
                      />
                    </div>
                    {(orderStatusFilter !== 'All' || orderDateStart || orderDateEnd) && (
                      <button 
                        onClick={() => {
                          setOrderStatusFilter('All');
                          setOrderDateStart('');
                          setOrderDateEnd('');
                        }}
                        className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-all flex items-center gap-1 text-xs font-bold"
                        title="Xóa bộ lọc"
                      >
                        <RefreshCw size={14} />
                        <span>Xóa lọc</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className={cn(
                  "rounded-2xl border overflow-hidden transition-all duration-500",
                  isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-100 shadow-sm"
                )}>
                  <table className="w-full text-left">
                    <thead className={cn(
                      "border-b transition-colors",
                      isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"
                    )}>
                      <tr>
                        <th className={cn("px-6 py-4 text-sm font-semibold", isDarkMode ? "text-slate-400" : "text-slate-600")}>Mã đơn</th>
                        <th className={cn("px-6 py-4 text-sm font-semibold", isDarkMode ? "text-slate-400" : "text-slate-600")}>Khách hàng</th>
                        <th className={cn("px-6 py-4 text-sm font-semibold", isDarkMode ? "text-slate-400" : "text-slate-600")}>Thanh toán</th>
                        <th className={cn("px-6 py-4 text-sm font-semibold", isDarkMode ? "text-slate-400" : "text-slate-600")}>Trạng thái</th>
                        <th className={cn("px-6 py-4 text-sm font-semibold", isDarkMode ? "text-slate-400" : "text-slate-600")}>Ngày tạo</th>
                        <th className={cn("px-6 py-4 text-sm font-semibold", isDarkMode ? "text-slate-400" : "text-slate-600")}>Tổng tiền</th>
                        <th className={cn("px-6 py-4 text-sm font-semibold text-right", isDarkMode ? "text-slate-400" : "text-slate-600")}>Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className={cn("divide-y", isDarkMode ? "divide-slate-800" : "divide-slate-100")}>
                      {filteredOrders.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-6 py-10 text-center text-slate-400 font-medium">
                            Không tìm thấy đơn hàng nào.
                          </td>
                        </tr>
                      ) : (
                        filteredOrders.map((order) => (
                          <tr key={order.id} className={cn(
                            "transition-colors",
                            isDarkMode ? "hover:bg-slate-800/50" : "hover:bg-slate-50"
                          )}>
                          <td className="px-6 py-4 font-mono text-sm text-indigo-600">#ORD-{order.id.toString().padStart(4, '0')}</td>
                          <td className={cn("px-6 py-4", isDarkMode ? "text-slate-200" : "text-slate-900")}>{order.customer_name || 'Khách vãng lai'}</td>
                          <td className="px-6 py-4">
                            <PaymentBadge method={order.payment_method} />
                          </td>
                          <td className="px-6 py-4">
                            <span className={cn(
                              "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border",
                              order.status === 'Hoàn thành' ? "bg-emerald-50 text-emerald-600 border-emerald-100" :
                              order.status === 'Chờ xử lý' ? "bg-amber-50 text-amber-600 border-amber-100" :
                              "bg-rose-50 text-rose-600 border-rose-100"
                            )}>
                              {order.status}
                            </span>
                          </td>
                          <td className={cn("px-6 py-4", isDarkMode ? "text-slate-500" : "text-slate-500")}>{new Date(order.created_at).toLocaleString('vi-VN')}</td>
                          <td className={cn("px-6 py-4 font-bold", isDarkMode ? "text-slate-100" : "text-slate-900")}>{formatCurrency(order.total_amount)}</td>
                          <td className="px-6 py-4 text-right">
                            <button 
                              onClick={() => {
                                setViewingOrder(order);
                                loadOrderDetails(order.id);
                              }}
                              className="text-indigo-600 hover:underline text-sm font-medium cursor-pointer"
                            >
                              Chi tiết
                            </button>
                          </td>
                        </tr>
                      )))}
                    </tbody>
                  </table>
                </div>

                {/* Order Details Modal */}
                <AnimatePresence>
                  {viewingOrder && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setViewingOrder(null)}
                        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
                      />
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className={cn(
                          "relative w-full max-w-2xl rounded-[32px] shadow-2xl overflow-hidden transition-all duration-500",
                          isDarkMode ? "bg-slate-900 border border-slate-800" : "bg-white"
                        )}
                      >
                        <div className={cn("p-8 border-b flex items-center justify-between", isDarkMode ? "border-slate-800" : "border-slate-100")}>
                          <div>
                            <h3 className={cn("text-2xl font-black", isDarkMode ? "text-slate-100" : "text-slate-900")}>Chi tiết đơn hàng</h3>
                            <p className="text-slate-500 font-bold mt-1">#ORD-{viewingOrder.id.toString().padStart(4, '0')}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <button 
                              onClick={() => handlePrintInvoice(viewingOrder, orderItems)}
                              className={cn(
                                "flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition-all",
                                isDarkMode ? "bg-slate-800 hover:bg-slate-700 text-slate-100" : "bg-slate-100 hover:bg-slate-200 text-slate-900"
                              )}
                            >
                              <Printer size={18} />
                              <span>In hóa đơn</span>
                            </button>
                            <button 
                              onClick={() => setViewingOrder(null)}
                              className={cn("p-2 rounded-xl transition-all", isDarkMode ? "hover:bg-slate-800 text-slate-400" : "hover:bg-slate-100 text-slate-500")}
                            >
                              <X size={24} />
                            </button>
                          </div>
                        </div>
                        
                        <div className="p-8 space-y-8 max-h-[60vh] overflow-y-auto">
                          <div className="grid grid-cols-2 gap-8">
                            <div>
                              <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Khách hàng</p>
                              <p className={cn("font-bold", isDarkMode ? "text-slate-100" : "text-slate-900")}>{viewingOrder.customer_name || 'Khách vãng lai'}</p>
                            </div>
                            <div>
                              <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Ngày tạo</p>
                              <p className={cn("font-bold", isDarkMode ? "text-slate-100" : "text-slate-900")}>{new Date(viewingOrder.created_at).toLocaleString('vi-VN')}</p>
                            </div>
                            <div>
                              <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Thanh toán</p>
                              <PaymentBadge method={viewingOrder.payment_method} />
                            </div>
                            <div>
                              <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Trạng thái</p>
                              <select 
                                value={viewingOrder.status}
                                onChange={(e) => handleUpdateOrderStatus(viewingOrder.id, e.target.value)}
                                className={cn(
                                  "px-3 py-1.5 border rounded-xl text-xs font-bold focus:ring-2 focus:ring-brand-500 outline-none transition-all",
                                  isDarkMode ? "bg-slate-800 border-slate-700 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-900"
                                )}
                              >
                                <option value="Chờ xử lý">Chờ xử lý</option>
                                <option value="Hoàn thành">Hoàn thành</option>
                                <option value="Đã hủy">Đã hủy</option>
                              </select>
                            </div>
                          </div>

                          <div>
                            <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Danh sách sản phẩm</p>
                            <div className="space-y-3">
                              {orderItems.map((item, i) => (
                                <div key={i} className={cn(
                                  "flex items-center justify-between p-4 rounded-2xl transition-colors",
                                  isDarkMode ? "bg-slate-800" : "bg-slate-50"
                                )}>
                                  <div className="flex items-center gap-4">
                                    <div className={cn(
                                      "w-10 h-10 rounded-xl flex items-center justify-center font-black shadow-sm",
                                      isDarkMode ? "bg-slate-700 text-indigo-400" : "bg-white text-brand-600"
                                    )}>
                                      {item.name.charAt(0)}
                                    </div>
                                    <div>
                                      <p className={cn("font-bold", isDarkMode ? "text-slate-100" : "text-slate-900")}>{item.name}</p>
                                      <p className={cn("text-xs font-medium", isDarkMode ? "text-slate-500" : "text-slate-500")}>{item.quantity} x {formatCurrency(item.price)}</p>
                                    </div>
                                  </div>
                                  <p className={cn("font-black", isDarkMode ? "text-slate-100" : "text-slate-900")}>{formatCurrency(item.price * item.quantity)}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className={cn(
                          "p-8 border-t space-y-3 transition-colors",
                          isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50 border-slate-100"
                        )}>
                          <div className="flex justify-between items-center text-sm font-bold text-slate-500">
                            <span>Tạm tính</span>
                            <span>{formatCurrency(viewingOrder.total_amount + (viewingOrder.discount_amount || 0))}</span>
                          </div>
                          {viewingOrder.discount_amount > 0 && (
                            <div className="flex justify-between items-center text-sm font-bold text-emerald-600">
                              <span>Giảm giá ({viewingOrder.coupon_code})</span>
                              <span>-{formatCurrency(viewingOrder.discount_amount)}</span>
                            </div>
                          )}
                          <div className="flex justify-between items-center pt-2">
                            <span className="text-lg font-bold text-slate-500">Tổng cộng</span>
                            <span className={cn("text-3xl font-black", isDarkMode ? "text-indigo-400" : "text-brand-600")}>{formatCurrency(viewingOrder.total_amount)}</span>
                          </div>
                        </div>
                      </motion.div>
                    </div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}

            {activeTab === 'inventory' && (
              <motion.div
                key="inventory"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className={cn("text-2xl font-bold", isDarkMode ? "text-slate-100" : "text-slate-900")}>Báo cáo tồn kho</h2>
                    <p className="text-slate-500 font-medium mt-1">Danh sách sản phẩm sắp hết hàng (dưới 10 sản phẩm)</p>
                  </div>
                  <div className={cn(
                    "px-6 py-3 rounded-2xl flex items-center gap-3",
                    isDarkMode ? "bg-slate-900 border border-slate-800" : "bg-white border border-slate-200 shadow-sm"
                  )}>
                    <AlertTriangle className="text-rose-500" size={20} />
                    <span className={cn("font-bold", isDarkMode ? "text-slate-100" : "text-slate-900")}>
                      {products.filter(p => p.stock < 10).length} sản phẩm cần nhập hàng
                    </span>
                  </div>
                </div>

                <div className={cn(
                  "rounded-[32px] border overflow-hidden transition-all duration-500",
                  isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200/60 shadow-sm"
                )}>
                  <table className="w-full text-left">
                    <thead className={cn(
                      "border-b transition-colors",
                      isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50/50 border-slate-100"
                    )}>
                      <tr>
                        <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Sản phẩm</th>
                        <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Danh mục</th>
                        <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Giá bán</th>
                        <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Tồn kho</th>
                        <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Trạng thái</th>
                      </tr>
                    </thead>
                    <tbody className={cn("divide-y transition-colors", isDarkMode ? "divide-slate-800" : "divide-slate-100")}>
                      {products.filter(p => p.stock < 10).length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-8 py-20 text-center">
                            <div className="flex flex-col items-center gap-4 opacity-20">
                              <PackageCheck size={64} />
                              <p className="font-black text-xl uppercase tracking-widest">Kho hàng đầy đủ</p>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        products.filter(p => p.stock < 10).map((product) => (
                          <tr key={product.id} className={cn("group transition-colors", isDarkMode ? "hover:bg-slate-800/30" : "hover:bg-slate-50/50")}>
                            <td className="px-8 py-5">
                              <div className="flex items-center gap-4">
                                <div className={cn(
                                  "w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg shadow-sm group-hover:scale-110 transition-transform",
                                  isDarkMode ? "bg-slate-800 text-indigo-400" : "bg-slate-100 text-brand-600"
                                )}>
                                  {product.name.charAt(0)}
                                </div>
                                <div>
                                  <p className={cn("font-bold", isDarkMode ? "text-slate-100" : "text-slate-900")}>{product.name}</p>
                                  <p className="text-xs font-bold text-slate-400">ID: #{product.id.toString().padStart(4, '0')}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-8 py-5">
                              <span className={cn(
                                "px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider border",
                                isDarkMode ? "bg-slate-800 border-slate-700 text-slate-400" : "bg-slate-100 border-slate-200 text-slate-500"
                              )}>
                                {product.category}
                              </span>
                            </td>
                            <td className={cn("px-8 py-5 font-bold", isDarkMode ? "text-slate-100" : "text-slate-900")}>
                              {formatCurrency(product.price)}
                            </td>
                            <td className="px-8 py-5">
                              <div className="flex items-center gap-3">
                                <span className={cn(
                                  "text-lg font-black",
                                  product.stock === 0 ? "text-rose-500" : "text-amber-500"
                                )}>
                                  {product.stock}
                                </span>
                                <div className="flex-1 h-1.5 w-24 bg-slate-100 rounded-full overflow-hidden">
                                  <div 
                                    className={cn("h-full rounded-full", product.stock === 0 ? "bg-rose-500" : "bg-amber-500")}
                                    style={{ width: `${Math.min(100, (product.stock / 10) * 100)}%` }}
                                  />
                                </div>
                              </div>
                            </td>
                            <td className="px-8 py-5">
                              {product.stock === 0 ? (
                                <span className="flex items-center gap-1.5 text-rose-500 font-black text-[10px] uppercase tracking-wider">
                                  <AlertTriangle size={14} />
                                  Hết hàng
                                </span>
                              ) : (
                                <span className="flex items-center gap-1.5 text-amber-500 font-black text-[10px] uppercase tracking-wider">
                                  <AlertTriangle size={14} />
                                  Sắp hết hàng
                                </span>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {activeTab === 'settings' && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                <div className="flex items-center justify-between">
                  <h2 className={cn("text-2xl font-bold", isDarkMode ? "text-slate-100" : "text-slate-900")}>Cài đặt hệ thống</h2>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Settings Navigation */}
                  <div className="lg:col-span-1 space-y-2">
                    <button 
                      onClick={() => setSettingsTab('store')}
                      className={cn(
                        "w-full flex items-center gap-3 p-4 rounded-2xl font-bold transition-all",
                        settingsTab === 'store' 
                          ? (isDarkMode ? "bg-slate-800 border border-indigo-500/20 text-indigo-400 shadow-sm" : "bg-white border border-brand-500/20 text-brand-600 shadow-sm") 
                          : (isDarkMode ? "text-slate-400 hover:bg-slate-800/50" : "text-slate-600 hover:bg-white/50")
                      )}
                    >
                      <Store size={20} />
                      <span>Thông tin cửa hàng</span>
                    </button>
                    <button 
                      onClick={() => setSettingsTab('account')}
                      className={cn(
                        "w-full flex items-center gap-3 p-4 rounded-2xl font-bold transition-all",
                        settingsTab === 'account' 
                          ? (isDarkMode ? "bg-slate-800 border border-indigo-500/20 text-indigo-400 shadow-sm" : "bg-white border border-brand-500/20 text-brand-600 shadow-sm") 
                          : (isDarkMode ? "text-slate-400 hover:bg-slate-800/50" : "text-slate-600 hover:bg-white/50")
                      )}
                    >
                      <User size={20} />
                      <span>Tài khoản của tôi</span>
                    </button>
                    <button 
                      onClick={() => setSettingsTab('notifications')}
                      className={cn(
                        "w-full flex items-center gap-3 p-4 rounded-2xl font-bold transition-all",
                        settingsTab === 'notifications' 
                          ? (isDarkMode ? "bg-slate-800 border border-indigo-500/20 text-indigo-400 shadow-sm" : "bg-white border border-brand-500/20 text-brand-600 shadow-sm") 
                          : (isDarkMode ? "text-slate-400 hover:bg-slate-800/50" : "text-slate-600 hover:bg-white/50")
                      )}
                    >
                      <Bell size={20} />
                      <span>Thông báo</span>
                    </button>
                    <button 
                      onClick={() => setSettingsTab('language')}
                      className={cn(
                        "w-full flex items-center gap-3 p-4 rounded-2xl font-bold transition-all",
                        settingsTab === 'language' 
                          ? (isDarkMode ? "bg-slate-800 border border-indigo-500/20 text-indigo-400 shadow-sm" : "bg-white border border-brand-500/20 text-brand-600 shadow-sm") 
                          : (isDarkMode ? "text-slate-400 hover:bg-slate-800/50" : "text-slate-600 hover:bg-white/50")
                      )}
                    >
                      <Globe size={20} />
                      <span>Ngôn ngữ & Khu vực</span>
                    </button>
                  </div>

                  {/* Settings Content */}
                  <div className="lg:col-span-2 space-y-6">
                    {settingsTab === 'store' && (
                      <div className={cn(
                        "p-8 rounded-[32px] border transition-all duration-500",
                        isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200/60 shadow-sm"
                      )}>
                        <h3 className={cn("text-xl font-black mb-8", isDarkMode ? "text-slate-100" : "text-slate-900")}>Thông tin cửa hàng</h3>
                        
                        <form onSubmit={handleUpdateStore} className="space-y-6">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                              <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Tên cửa hàng</label>
                              <input 
                                type="text" 
                                value={storeFormData.name}
                                onChange={(e) => setStoreFormData({ ...storeFormData, name: e.target.value })}
                                className={cn(
                                  "w-full px-5 py-4 border-2 border-transparent rounded-2xl focus:border-brand-500/20 focus:ring-4 focus:ring-brand-500/5 outline-none transition-all font-bold",
                                  isDarkMode ? "bg-slate-800 text-slate-100 focus:bg-slate-800" : "bg-slate-50 text-slate-900 focus:bg-white"
                                )}
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Số điện thoại</label>
                              <input 
                                type="text" 
                                value={storeFormData.phone}
                                onChange={(e) => setStoreFormData({ ...storeFormData, phone: e.target.value })}
                                className={cn(
                                  "w-full px-5 py-4 border-2 border-transparent rounded-2xl focus:border-brand-500/20 focus:ring-4 focus:ring-brand-500/5 outline-none transition-all font-bold",
                                  isDarkMode ? "bg-slate-800 text-slate-100 focus:bg-slate-800" : "bg-slate-50 text-slate-900 focus:bg-white"
                                )}
                              />
                            </div>
                          </div>

                          <div className="space-y-2">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Địa chỉ</label>
                            <textarea 
                              rows={3}
                              value={storeFormData.address}
                              onChange={(e) => setStoreFormData({ ...storeFormData, address: e.target.value })}
                              className={cn(
                                "w-full px-5 py-4 border-2 border-transparent rounded-2xl focus:border-brand-500/20 focus:ring-4 focus:ring-brand-500/5 outline-none transition-all font-bold resize-none",
                                isDarkMode ? "bg-slate-800 text-slate-100 focus:bg-slate-800" : "bg-slate-50 text-slate-900 focus:bg-white"
                              )}
                            />
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                              <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Loại tiền tệ</label>
                              <select 
                                value={storeFormData.currency}
                                onChange={(e) => setStoreFormData({ ...storeFormData, currency: e.target.value })}
                                className={cn(
                                  "w-full px-5 py-4 border-2 border-transparent rounded-2xl focus:border-brand-500/20 focus:ring-4 focus:ring-brand-500/5 outline-none transition-all font-bold appearance-none",
                                  isDarkMode ? "bg-slate-800 text-slate-100 focus:bg-slate-800" : "bg-slate-50 text-slate-900 focus:bg-white"
                                )}
                              >
                                <option>VNĐ (Việt Nam Đồng)</option>
                                <option>USD (US Dollar)</option>
                              </select>
                            </div>
                            <div className="space-y-2">
                              <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Múi giờ</label>
                              <select 
                                value={storeFormData.timezone}
                                onChange={(e) => setStoreFormData({ ...storeFormData, timezone: e.target.value })}
                                className={cn(
                                  "w-full px-5 py-4 border-2 border-transparent rounded-2xl focus:border-brand-500/20 focus:ring-4 focus:ring-brand-500/5 outline-none transition-all font-bold appearance-none",
                                  isDarkMode ? "bg-slate-800 text-slate-100 focus:bg-slate-800" : "bg-slate-50 text-slate-900 focus:bg-white"
                                )}
                              >
                                <option>(GMT+07:00) Bangkok, Hanoi, Jakarta</option>
                                <option>(GMT+00:00) UTC</option>
                              </select>
                            </div>
                          </div>

                          <div className={cn("pt-6 border-t flex justify-end", isDarkMode ? "border-slate-800" : "border-slate-100")}>
                            <button 
                              type="submit"
                              className="bg-brand-600 text-white px-8 py-4 rounded-2xl font-black shadow-lg shadow-brand-200 hover:bg-brand-700 transition-all active:scale-[0.98]"
                            >
                              Lưu thay đổi
                            </button>
                          </div>
                        </form>
                      </div>
                    )}

                    {settingsTab === 'account' && (
                      <div className={cn(
                        "p-8 rounded-[32px] border transition-all duration-500",
                        isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200/60 shadow-sm"
                      )}>
                        <h3 className={cn("text-xl font-black mb-8", isDarkMode ? "text-slate-100" : "text-slate-900")}>Tài khoản của tôi</h3>
                        <form onSubmit={handleUpdateAccount} className="space-y-6">
                          <div className="flex items-center gap-6 mb-8">
                            {user.avatar ? (
                              <img src={user.avatar} className={cn("w-24 h-24 rounded-3xl object-cover shadow-lg shadow-brand-100 border-4", isDarkMode ? "border-slate-800" : "border-white")} />
                            ) : (
                              <div className={cn("w-24 h-24 rounded-3xl bg-gradient-to-br from-brand-400 to-brand-600 shadow-lg shadow-brand-100 border-4", isDarkMode ? "border-slate-800" : "border-white")} />
                            )}
                            <div>
                              <input 
                                type="file" 
                                ref={fileInputRef}
                                className="hidden" 
                                accept="image/*"
                                onChange={handleAvatarChange}
                              />
                              <button 
                                onClick={() => fileInputRef.current?.click()}
                                className={cn(
                                  "px-4 py-2 rounded-xl font-bold text-sm transition-all",
                                  isDarkMode ? "bg-slate-800 text-slate-100 hover:bg-slate-700" : "bg-slate-100 text-slate-900 hover:bg-slate-200"
                                )}
                              >
                                Thay đổi ảnh đại diện
                              </button>
                              <p className="text-xs text-slate-400 mt-2 font-medium">JPG, GIF hoặc PNG. Tối đa 2MB.</p>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                              <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Tên hiển thị</label>
                              <input 
                                type="text" 
                                value={accountFormData.username}
                                onChange={(e) => setAccountFormData({ ...accountFormData, username: e.target.value })}
                                className={cn(
                                  "w-full px-5 py-4 border-2 border-transparent rounded-2xl focus:border-brand-500/20 focus:ring-4 focus:ring-brand-500/5 outline-none transition-all font-bold",
                                  isDarkMode ? "bg-slate-800 text-slate-100 focus:bg-slate-800" : "bg-slate-50 text-slate-900 focus:bg-white"
                                )}
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Email</label>
                              <input 
                                type="email" 
                                value={accountFormData.email}
                                onChange={(e) => setAccountFormData({ ...accountFormData, email: e.target.value })}
                                className={cn(
                                  "w-full px-5 py-4 border-2 border-transparent rounded-2xl focus:border-brand-500/20 focus:ring-4 focus:ring-brand-500/5 outline-none transition-all font-bold",
                                  isDarkMode ? "bg-slate-800 text-slate-100 focus:bg-slate-800" : "bg-slate-50 text-slate-900 focus:bg-white"
                                )}
                              />
                            </div>
                          </div>
                          <div className={cn("pt-6 border-t flex justify-end", isDarkMode ? "border-slate-800" : "border-slate-100")}>
                            <button type="submit" className="bg-brand-600 text-white px-8 py-4 rounded-2xl font-black shadow-lg shadow-brand-200 hover:bg-brand-700 transition-all active:scale-[0.98]">
                              Cập nhật tài khoản
                            </button>
                          </div>
                        </form>
                      </div>
                    )}

                    {settingsTab === 'notifications' && (
                      <div className={cn(
                        "p-8 rounded-[32px] border transition-all duration-500",
                        isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200/60 shadow-sm"
                      )}>
                        <h3 className={cn("text-xl font-black mb-8", isDarkMode ? "text-slate-100" : "text-slate-900")}>Thông báo</h3>
                        <div className="space-y-6">
                          {[
                            { id: 'newOrder', title: 'Thông báo đơn hàng mới', desc: 'Nhận thông báo khi có khách hàng đặt hàng.' },
                            { id: 'lowStock', title: 'Cảnh báo tồn kho thấp', desc: 'Nhận thông báo khi sản phẩm sắp hết hàng.' },
                            { id: 'dailyReport', title: 'Báo cáo doanh thu ngày', desc: 'Gửi báo cáo tổng kết doanh thu vào cuối ngày.' },
                            { id: 'systemUpdate', title: 'Cập nhật hệ thống', desc: 'Thông báo về các tính năng mới và bảo trì.' }
                          ].map((item, i) => {
                            const isChecked = notificationSettings[item.id as keyof typeof notificationSettings];
                            return (
                              <div key={i} className={cn(
                                "flex items-center justify-between p-4 rounded-2xl transition-colors",
                                isDarkMode ? "bg-slate-800" : "bg-slate-50"
                              )}>
                                <div>
                                  <h4 className={cn("font-bold", isDarkMode ? "text-slate-100" : "text-slate-900")}>{item.title}</h4>
                                  <p className={cn("text-xs font-medium", isDarkMode ? "text-slate-500" : "text-slate-500")}>{item.desc}</p>
                                </div>
                                <div 
                                  onClick={() => setNotificationSettings(prev => ({ ...prev, [item.id]: !prev[item.id as keyof typeof notificationSettings] }))}
                                  className={cn(
                                    "w-12 h-6 rounded-full relative cursor-pointer transition-colors",
                                    isChecked 
                                      ? (isDarkMode ? "bg-indigo-600" : "bg-brand-600") 
                                      : (isDarkMode ? "bg-slate-700" : "bg-slate-300")
                                  )}
                                >
                                  <div className={cn(
                                    "absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-all",
                                    isChecked ? "right-1" : "left-1"
                                  )} />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {settingsTab === 'language' && (
                      <div className={cn(
                        "p-8 rounded-[32px] border transition-all duration-500",
                        isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200/60 shadow-sm"
                      )}>
                        <h3 className={cn("text-xl font-black mb-8", isDarkMode ? "text-slate-100" : "text-slate-900")}>Ngôn ngữ & Khu vực</h3>
                        <div className="space-y-6">
                          <div className="space-y-2">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Ngôn ngữ hiển thị</label>
                            <select 
                              value={language}
                              onChange={(e) => setLanguage(e.target.value as 'vi' | 'en')}
                              className={cn(
                                "w-full px-5 py-4 border-2 border-transparent rounded-2xl focus:border-brand-500/20 focus:ring-4 focus:ring-brand-500/5 outline-none transition-all font-bold appearance-none",
                                isDarkMode ? "bg-slate-800 text-slate-100 focus:bg-slate-800" : "bg-slate-50 text-slate-900 focus:bg-white"
                              )}
                            >
                              <option value="vi">Tiếng Việt</option>
                              <option value="en">English (Tiếng Anh)</option>
                            </select>
                          </div>
                          <div className="space-y-2">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Định dạng ngày tháng</label>
                            <select 
                              className={cn(
                                "w-full px-5 py-4 border-2 border-transparent rounded-2xl focus:border-brand-500/20 focus:ring-4 focus:ring-brand-500/5 outline-none transition-all font-bold appearance-none",
                                isDarkMode ? "bg-slate-800 text-slate-100 focus:bg-slate-800" : "bg-slate-50 text-slate-900 focus:bg-white"
                              )}
                            >
                              <option>DD/MM/YYYY (Ví dụ: 27/02/2026)</option>
                              <option>MM/DD/YYYY (Ví dụ: 02/27/2026)</option>
                              <option>YYYY-MM-DD (Ví dụ: 2026-02-27)</option>
                            </select>
                          </div>
                          <div className={cn("pt-6 border-t flex justify-end", isDarkMode ? "border-slate-800" : "border-slate-100")}>
                            <button 
                              onClick={() => alert('Cập nhật ngôn ngữ và khu vực thành công!')}
                              className="bg-brand-600 text-white px-8 py-4 rounded-2xl font-black shadow-lg shadow-brand-200 hover:bg-brand-700 transition-all active:scale-[0.98]"
                            >
                              Lưu thay đổi
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                    {settingsTab === 'store' && (
                      <div className={cn(
                        "p-8 rounded-[32px] border transition-all duration-500 mt-8",
                        isDarkMode ? "bg-slate-900 border-rose-900/30" : "bg-white border-rose-100"
                      )}>
                        <h3 className="text-xl font-black text-rose-600 mb-4">Khu vực nguy hiểm</h3>
                        <p className="text-slate-500 font-medium mb-6">Xóa cửa hàng sẽ xóa tất cả dữ liệu vĩnh viễn và không thể khôi phục.</p>
                        <button 
                          onClick={() => {
                            if (window.confirm('Bạn có chắc chắn muốn xóa cửa hàng? Hành động này không thể hoàn tác.')) {
                              alert('Tính năng xóa cửa hàng chưa được triển khai.');
                            }
                          }}
                          className={cn(
                          "px-6 py-3 border-2 rounded-xl font-bold transition-all",
                          isDarkMode ? "border-rose-900/30 text-rose-500 hover:bg-rose-900/20" : "border-rose-100 text-rose-600 hover:bg-rose-50"
                        )}>
                          Xóa cửa hàng
                        </button>
                      </div>

                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      <AnimatePresence>
        {showQRModal && (
          <PaymentQRModal
            isOpen={showQRModal}
            onClose={() => setShowQRModal(false)}
            onSuccess={processOrder}
            amount={cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)}
            type={qrType}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
