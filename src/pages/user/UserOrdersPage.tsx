import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useStoreData } from '../../context/StoreDataContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { EmptyState } from '../../components/common/EmptyState';

export const UserOrdersPage: React.FC = () => {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { orders } = useStoreData();

  const myOrders = orders.filter(
    (o) => o.userId === user?.id || o.customerEmail.toLowerCase() === user?.email.toLowerCase()
  );

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold text-[#C58917] mb-1">Order History</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2E5126]">
          My Orders
        </h1>
      </div>

      {myOrders.length === 0 ? (
        <EmptyState
          title="No Orders Yet"
          description="Once you place an order for Natural Store raw honey, your complete purchase history and invoices will appear here."
          actionLabel="Explore Honey Shop"
          actionTo="/shop"
        />
      ) : (
        <div className="bg-white dark:bg-[#152412] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F7F9F4]/75 dark:bg-[#1D3119]/80 text-xs text-[#53654D] dark:text-[#B2C3AA] border-b border-[#2E5126]/10 dark:border-[#EEF4E9]/10">
                <tr>
                  <th className="px-5 py-3.5 font-medium">Order ID</th>
                  <th className="px-5 py-3.5 font-medium">Order Date</th>
                  <th className="px-5 py-3.5 font-medium">Products</th>
                  <th className="px-5 py-3.5 font-medium text-right">Total Amount</th>
                  <th className="px-5 py-3.5 font-medium">Payment Status</th>
                  <th className="px-5 py-3.5 font-medium">Order Status</th>
                  <th className="px-5 py-3.5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2E5126]/8 dark:divide-[#EEF4E9]/10">
                {myOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-[#F7F9F4]/40 dark:hover:bg-[#1D3119]/40">
                    <td className="px-5 py-4 font-mono-tabular font-semibold whitespace-nowrap">
                      {ord.id}
                    </td>
                    <td className="px-5 py-4 font-mono-tabular text-xs text-[#53654D] dark:text-[#B2C3AA] whitespace-nowrap">
                      {formatDate(ord.orderDate)}
                    </td>
                    <td className="px-5 py-4 text-xs max-w-xs">
                      {ord.items.map((item, idx) => (
                        <div key={`${item.productId}-${idx}`}>
                          {item.productName} × {item.quantity}
                        </div>
                      ))}
                    </td>
                    <td className="px-5 py-4 text-right font-mono-tabular font-semibold whitespace-nowrap">
                      {formatCurrency(ord.totalAmount)}
                    </td>
                    <td className="px-5 py-4 text-xs font-medium whitespace-nowrap">
                      {ord.paymentStatus}
                    </td>
                    <td className="px-5 py-4 text-xs font-medium text-[#4F773E] dark:text-[#86B86E] whitespace-nowrap">
                      {ord.orderStatus}
                    </td>
                    <td className="px-5 py-4 text-right whitespace-nowrap space-x-3">
                      <button
                        type="button"
                        onClick={() => {
                          ord.items.forEach((item) =>
                            addToCart(item.productId, item.quantity, {
                              variantLabel: item.weight,
                              unitPrice: item.unitPrice,
                            })
                          );
                        }}
                        className="text-xs font-medium text-[#53654D] dark:text-[#B2C3AA] hover:text-[#2E5126] dark:hover:text-[#EEF4E9]"
                      >
                        Reorder
                      </button>
                      <Link
                        to={`/account/orders/${ord.id}`}
                        className="text-xs font-semibold text-[#C58917] hover:text-[#2E5126] dark:hover:text-[#EEF4E9]"
                      >
                        Details →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
