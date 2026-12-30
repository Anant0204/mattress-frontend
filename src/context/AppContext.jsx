import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  INITIAL_PRODUCTS,
  INITIAL_SUPPLIERS,
  INITIAL_ORDERS,
  INITIAL_PURCHASE_ORDERS,
  INITIAL_POS_SALES,
  INITIAL_PAYMENTS,
  INITIAL_SETTINGS,
} from '../data/seedData';
import { generateId, generateBarcode, getTodayISO } from '../utils/format';

const STORAGE_KEY = 'slumberflow_retail_state_v1';

const AppContext = createContext(null);

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        products: parsed.products || INITIAL_PRODUCTS,
        suppliers: parsed.suppliers || INITIAL_SUPPLIERS,
        orders: parsed.orders || INITIAL_ORDERS,
        purchaseOrders: parsed.purchaseOrders || INITIAL_PURCHASE_ORDERS,
        posSales: parsed.posSales || INITIAL_POS_SALES,
        payments: parsed.payments || INITIAL_PAYMENTS,
        settings: parsed.settings ? { ...INITIAL_SETTINGS, ...parsed.settings } : INITIAL_SETTINGS,
      };
    }
  } catch (err) {
    console.warn('Could not load saved state:', err);
  }
  return {
    products: INITIAL_PRODUCTS,
    suppliers: INITIAL_SUPPLIERS,
    orders: INITIAL_ORDERS,
    purchaseOrders: INITIAL_PURCHASE_ORDERS,
    posSales: INITIAL_POS_SALES,
    payments: INITIAL_PAYMENTS,
    settings: INITIAL_SETTINGS,
  };
}

export function AppProvider({ children }) {
  const [state, setState] = useState(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('Could not persist state:', err);
    }
  }, [state]);

  // --- Products ---
  const addProduct = useCallback((productData) => {
    const visualMap = {
      Mattresses: 'mattress',
      'Bed Bases': 'base',
      Pillows: 'pillow',
      'Bedding Accessories': 'accessory',
    };
    setState((prev) => {
      const id = generateId('PRD', prev.products);
      const barcode = productData.barcode?.trim() || generateBarcode(productData.sku || id);
      const newProduct = {
        ...productData,
        id,
        barcode,
        purchasePrice: Number(productData.purchasePrice) || 0,
        sellingPrice: Number(productData.sellingPrice) || 0,
        totalStock: Number(productData.totalStock) || 0,
        reservedStock: Number(productData.reservedStock) || 0,
        lowStockThreshold: Number(productData.lowStockThreshold) || 5,
        visualType: visualMap[productData.category] || 'mattress',
        accent: productData.accent || '#2563EB',
      };
      return { ...prev, products: [newProduct, ...prev.products] };
    });
  }, []);

  const updateProduct = useCallback((id, updates) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === id
          ? {
              ...p,
              ...updates,
              purchasePrice:
                updates.purchasePrice !== undefined ? Number(updates.purchasePrice) : p.purchasePrice,
              sellingPrice:
                updates.sellingPrice !== undefined ? Number(updates.sellingPrice) : p.sellingPrice,
              totalStock: updates.totalStock !== undefined ? Number(updates.totalStock) : p.totalStock,
              reservedStock:
                updates.reservedStock !== undefined ? Number(updates.reservedStock) : p.reservedStock,
              lowStockThreshold:
                updates.lowStockThreshold !== undefined
                  ? Number(updates.lowStockThreshold)
                  : p.lowStockThreshold,
            }
          : p
      ),
    }));
  }, []);

  const deleteProduct = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== id),
    }));
  }, []);

  // --- Customer Orders ---
  const addOrder = useCallback((orderData) => {
    let createdOrder = null;
    setState((prev) => {
      const id = generateId('ORD', prev.orders);
      const advance = Number(orderData.advanceAmount) || 0;
      const total = Number(orderData.totalAmount) || 0;
      const paymentDate = new Date().toISOString();
      const paymentEntries = [];
      let newGlobalPayments = prev.payments;

      if (advance > 0) {
        const payId = generateId('PAY', prev.payments);
        const entry = {
          id: payId,
          type: advance >= total ? 'Full' : 'Advance',
          amount: advance,
          method: orderData.paymentMethod || 'Card',
          date: paymentDate,
          note: 'Initial advance recorded with order',
        };
        paymentEntries.push(entry);
        newGlobalPayments = [
          {
            id: payId,
            source: 'Customer Order',
            referenceId: id,
            customerName: orderData.customerName,
            type: advance >= total ? 'Full' : 'Advance',
            amount: advance,
            method: orderData.paymentMethod || 'Card',
            date: paymentDate,
          },
          ...prev.payments,
        ];
      }

      const initialStatus =
        advance >= total && total > 0
          ? 'Fully Paid'
          : advance > 0
          ? 'Advance Received'
          : 'New Order';

      createdOrder = {
        id,
        customerName: orderData.customerName,
        phone: orderData.phone,
        email: orderData.email || '',
        address: orderData.address || '',
        orderDate: getTodayISO(),
        expectedSupplierDelivery: orderData.expectedSupplierDelivery || orderData.expectedCustomerDelivery || getTodayISO(),
        expectedCustomerDelivery: orderData.expectedCustomerDelivery || getTodayISO(),
        status: initialStatus,
        deliveryStatus: 'Waiting',
        notes: orderData.notes || '',
        items: orderData.items,
        totalAmount: total,
        advancePaid: advance,
        payments: paymentEntries,
      };

      // Reserve stock for ordered products
      const updatedProducts = prev.products.map((p) => {
        const orderedItem = orderData.items.find((it) => it.productId === p.id);
        if (!orderedItem) return p;
        return {
          ...p,
          reservedStock: p.reservedStock + (Number(orderedItem.quantity) || 0),
        };
      });

      return {
        ...prev,
        orders: [createdOrder, ...prev.orders],
        products: updatedProducts,
        payments: newGlobalPayments,
      };
    });
    return createdOrder;
  }, []);

  const updateOrderStatus = useCallback((orderId, status) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => {
        if (o.id !== orderId) return o;
        let deliveryStatus = o.deliveryStatus;
        if (status === 'Ready for Delivery') deliveryStatus = 'Ready for Delivery';
        if (status === 'Delivered' || status === 'Completed') deliveryStatus = 'Delivered';
        return { ...o, status, deliveryStatus };
      }),
    }));
  }, []);

  const updateDeliveryStatus = useCallback((orderId, deliveryStatus) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => {
        if (o.id !== orderId) return o;
        let status = o.status;
        if (deliveryStatus === 'Ready for Delivery' && !['Delivered', 'Fully Paid', 'Completed'].includes(o.status)) {
          status = 'Ready for Delivery';
        }
        if (deliveryStatus === 'Delivered' && !['Fully Paid', 'Completed'].includes(o.status)) {
          status = 'Delivered';
        }
        return { ...o, deliveryStatus, status };
      }),
    }));
  }, []);

  const recordOrderPayment = useCallback((orderId, amount, method, note = '') => {
    const val = Number(amount) || 0;
    if (val <= 0) return;
    setState((prev) => {
      const targetOrder = prev.orders.find((o) => o.id === orderId);
      if (!targetOrder) return prev;
      const payId = generateId('PAY', prev.payments);
      const now = new Date().toISOString();
      const newPaid = Math.min(targetOrder.totalAmount, targetOrder.advancePaid + val);
      const isFinal = newPaid >= targetOrder.totalAmount;
      const payType = isFinal ? 'Final' : targetOrder.advancePaid === 0 ? 'Advance' : 'Partial';

      const orderPayment = {
        id: payId,
        type: payType,
        amount: val,
        method,
        date: now,
        note: note || `${payType} payment recorded`,
      };

      const updatedOrders = prev.orders.map((o) => {
        if (o.id !== orderId) return o;
        let nextStatus = o.status;
        if (isFinal) {
          nextStatus = o.deliveryStatus === 'Delivered' ? 'Completed' : 'Fully Paid';
        } else if (o.status === 'New Order') {
          nextStatus = 'Advance Received';
        }
        return {
          ...o,
          advancePaid: newPaid,
          status: nextStatus,
          payments: [...o.payments, orderPayment],
        };
      });

      const globalEntry = {
        id: payId,
        source: 'Customer Order',
        referenceId: orderId,
        customerName: targetOrder.customerName,
        type: payType,
        amount: val,
        method,
        date: now,
      };

      return {
        ...prev,
        orders: updatedOrders,
        payments: [globalEntry, ...prev.payments],
      };
    });
  }, []);

  const deleteOrder = useCallback((orderId) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.filter((o) => o.id !== orderId),
    }));
  }, []);

  // --- POS Sales ---
  const completePosSale = useCallback(({ items, subtotal, discount, totalAmount, paymentMethod, customerName }) => {
    let createdSale = null;
    setState((prev) => {
      const id = generateId('POS', prev.posSales);
      const payId = generateId('PAY', prev.payments);
      const now = new Date().toISOString();

      createdSale = {
        id,
        date: now,
        customerName: customerName || 'Walk-in Customer',
        items,
        subtotal: Number(subtotal) || 0,
        discount: Number(discount) || 0,
        totalAmount: Number(totalAmount) || 0,
        paymentMethod: paymentMethod || 'Cash',
      };

      const updatedProducts = prev.products.map((p) => {
        const sold = items.find((it) => it.productId === p.id);
        if (!sold) return p;
        return {
          ...p,
          totalStock: Math.max(0, p.totalStock - (Number(sold.quantity) || 0)),
        };
      });

      const paymentEntry = {
        id: payId,
        source: 'POS Sale',
        referenceId: id,
        customerName: customerName || 'Walk-in Customer',
        type: 'POS Full',
        amount: Number(totalAmount) || 0,
        method: paymentMethod || 'Cash',
        date: now,
      };

      return {
        ...prev,
        products: updatedProducts,
        posSales: [createdSale, ...prev.posSales],
        payments: [paymentEntry, ...prev.payments],
      };
    });
    return createdSale;
  }, []);

  // --- Suppliers ---
  const addSupplier = useCallback((supplierData) => {
    setState((prev) => {
      const id = generateId('SUP', prev.suppliers);
      const newSupplier = {
        ...supplierData,
        id,
        leadTimeDays: Number(supplierData.leadTimeDays) || 7,
        categories: supplierData.categories || ['Mattresses'],
        totalPurchased: 0,
        activeOrders: 0,
      };
      return { ...prev, suppliers: [newSupplier, ...prev.suppliers] };
    });
  }, []);

  const updateSupplier = useCallback((id, updates) => {
    setState((prev) => ({
      ...prev,
      suppliers: prev.suppliers.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    }));
  }, []);

  const deleteSupplier = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      suppliers: prev.suppliers.filter((s) => s.id !== id),
    }));
  }, []);

  // --- Purchase Orders ---
  const addPurchaseOrder = useCallback((poData) => {
    setState((prev) => {
      const id = generateId('PO', prev.purchaseOrders);
      const supplier = prev.suppliers.find((s) => s.id === poData.supplierId);
      const totalAmount = poData.items.reduce(
        (sum, it) => sum + (Number(it.orderedQty) || 0) * (Number(it.unitCost) || 0),
        0
      );
      const newPO = {
        id,
        supplierId: poData.supplierId,
        supplierName: supplier ? supplier.name : poData.supplierName || 'Unknown Supplier',
        orderDate: getTodayISO(),
        expectedDelivery: poData.expectedDelivery || getTodayISO(),
        status: poData.status || 'Sent',
        notes: poData.notes || '',
        items: poData.items.map((it) => ({
          ...it,
          orderedQty: Number(it.orderedQty) || 0,
          receivedQty: 0,
          unitCost: Number(it.unitCost) || 0,
        })),
        totalAmount,
      };
      const updatedSuppliers = prev.suppliers.map((s) =>
        s.id === poData.supplierId
          ? {
              ...s,
              totalPurchased: s.totalPurchased + totalAmount,
              activeOrders: s.activeOrders + 1,
            }
          : s
      );
      return {
        ...prev,
        purchaseOrders: [newPO, ...prev.purchaseOrders],
        suppliers: updatedSuppliers,
      };
    });
  }, []);

  const updatePOStatus = useCallback((poId, status) => {
    setState((prev) => ({
      ...prev,
      purchaseOrders: prev.purchaseOrders.map((po) => (po.id === poId ? { ...po, status } : po)),
    }));
  }, []);

  // --- Goods Receiving ---
  const receiveGoods = useCallback((poId, receiveMap) => {
    // receiveMap: { [productId]: qtyToReceiveNow }
    setState((prev) => {
      const targetPO = prev.purchaseOrders.find((po) => po.id === poId);
      if (!targetPO) return prev;

      const updatedItems = targetPO.items.map((item) => {
        const addQty = Math.max(0, Number(receiveMap[item.productId]) || 0);
        const remaining = Math.max(0, item.orderedQty - item.receivedQty);
        const actualAdd = Math.min(addQty, remaining);
        return {
          ...item,
          receivedQty: item.receivedQty + actualAdd,
          _justReceived: actualAdd,
        };
      });

      const allReceived = updatedItems.every((it) => it.receivedQty >= it.orderedQty);
      const anyReceived = updatedItems.some((it) => it.receivedQty > 0);
      const nextStatus = allReceived
        ? 'Received'
        : anyReceived
        ? 'Partially Received'
        : targetPO.status;

      const cleanItems = updatedItems.map(({ _justReceived, ...rest }) => rest);

      const updatedPOs = prev.purchaseOrders.map((po) =>
        po.id === poId ? { ...po, items: cleanItems, status: nextStatus } : po
      );

      // Add received stock to inventory
      const updatedProducts = prev.products.map((p) => {
        const recItem = updatedItems.find((it) => it.productId === p.id);
        if (!recItem || !recItem._justReceived) return p;
        return {
          ...p,
          totalStock: p.totalStock + recItem._justReceived,
        };
      });

      return {
        ...prev,
        purchaseOrders: updatedPOs,
        products: updatedProducts,
      };
    });
  }, []);

  // --- Settings ---
  const updateSettings = useCallback((partial) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...partial,
      },
    }));
  }, []);

  const addUser = useCallback((userData) => {
    setState((prev) => {
      const id = generateId('USR', prev.settings.users);
      const newUser = {
        ...userData,
        id,
        status: 'Active',
        lastActive: 'Invited just now',
      };
      return {
        ...prev,
        settings: {
          ...prev.settings,
          users: [...prev.settings.users, newUser],
        },
      };
    });
  }, []);

  const removeUser = useCallback((userId) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        users: prev.settings.users.filter((u) => u.id !== userId),
      },
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      products: INITIAL_PRODUCTS,
      suppliers: INITIAL_SUPPLIERS,
      orders: INITIAL_ORDERS,
      purchaseOrders: INITIAL_PURCHASE_ORDERS,
      posSales: INITIAL_POS_SALES,
      payments: INITIAL_PAYMENTS,
      settings: INITIAL_SETTINGS,
    });
  }, []);

  return (
    <AppContext.Provider
      value={{
        ...state,
        addProduct,
        updateProduct,
        deleteProduct,
        addOrder,
        updateOrderStatus,
        updateDeliveryStatus,
        recordOrderPayment,
        deleteOrder,
        completePosSale,
        addSupplier,
        updateSupplier,
        deleteSupplier,
        addPurchaseOrder,
        updatePOStatus,
        receiveGoods,
        updateSettings,
        addUser,
        removeUser,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
