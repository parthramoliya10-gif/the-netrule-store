import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Heart, MapPin, Package, ShoppingBag } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useStoreData } from '../../context/StoreDataContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { formatCurrency, formatDate } from '../../utils/formatters';

export const UserDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { orders } = useStoreData();
  const { totalCount } = useCart();
  const { wishlistIds } = useWishlist();

  const myOrders = orders.filter(
    (o) => o.userId === user?.id || o.customerEmail.toLowerCase() === user?.email.toLowerCase()
  );
  const totalSpent = myOrders.reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#C58917] mb-1">Member Overview</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2E5126]">
            Welcome back, {user?.fullName.split(' ')[0]}
          </h1>
          <p className="text-xs text-[#53654D] mt-1">
            Manage your honey orders, saved delivery addresses, wishlist, and profile details.
          </p>
        </div>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-medium bg-[#2E5126] text-[#F7F9F4] hover:bg-[#C58917] transition-colors self-start sm:self-auto whitespace-nowrap"
        >
          <span>Shop Fresh Harvests</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#2E5126]/10 rounded-xl p-5">
          <div className="flex items-center justify-between text-[#53654D] mb-2">
            <span className="text-xs">Total Orders</span>
            <Package className="w-4 h-4 text-[#C58917]" />
          </div>
          <p className="font-mono-tabular text-2xl font-semibold text-[#2E5126]">{myOrders.length}</p>
          <p className="text-xs text-[#53654D] mt-1 font-mono-tabular">
            Spent: {formatCurrency(totalSpent)}
          </p>
        </div>

        <div className="bg-white border border-[#2E5126]/10 rounded-xl p-5">
          <div className="flex items-center justify-between text-[#53654D] mb-2">
            <span className="text-xs">Wishlist Jars</span>
            <Heart className="w-4 h-4 text-[#C58917]" />
          </div>
          <p className="font-mono-tabular text-2xl font-semibold text-[#2E5126]">
            {wishlistIds.length}
          </p>
          <Link to="/account/wishlist" className="text-xs text-[#C58917] hover:underline mt-1 inline-block">
            View saved items
          </Link>
        </div>

        <div className="bg-white border border-[#2E5126]/10 rounded-xl p-5">
          <div className="flex items-center justify-between text-[#53654D] mb-2">
            <span className="text-xs">Active Cart</span>
            <ShoppingBag className="w-4 h-4 text-[#C58917]" />
          </div>
          <p className="font-mono-tabular text-2xl font-semibold text-[#2E5126]">{totalCount}</p>
          <Link to="/account/cart" className="text-xs text-[#C58917] hover:underline mt-1 inline-block">
            Review basket
          </Link>
        </div>

        <div className="bg-white border border-[#2E5126]/10 rounded-xl p-5">
          <div className="flex items-center justify-between text-[#53654D] mb-2">
            <span className="text-xs">Saved Addresses</span>
            <MapPin className="w-4 h-4 text-[#C58917]" />
          </div>
          <p className="font-mono-tabular text-2xl font-semibold text-[#2E5126]">
            {user?.addresses.length || 0}
          </p>
          <Link to="/account/addresses" className="text-xs text-[#C58917] hover:underline mt-1 inline-block">
            Manage locations
          </Link>
        </div>
      </div>

      {/* Recent Orders */}
      <section className="bg-white border border-[#2E5126]/10 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#2E5126]/10 flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-[#2E5126]">Recent Orders</h2>
          <Link to="/account/orders" className="text-xs font-medium text-[#C58917] hover:text-[#2E5126]">
            View All Orders →
          </Link>
        </div>

        {myOrders.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F7F9F4]/70 text-xs text-[#53654D] border-b border-[#2E5126]/10">
                <tr>
                  <th className="px-6 py-3 font-medium">Order ID</th>
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium">Items</th>
                  <th className="px-6 py-3 font-medium text-right">Total</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2E5126]/8">
                {myOrders.slice(0, 4).map((ord) => (
                  <tr key={ord.id} className="hover:bg-[#F7F9F4]/35">
                    <td className="px-6 py-3.5 font-mono-tabular font-medium text-[#2E5126]">
                      {ord.id}
                    </td>
                    <td className="px-6 py-3.5 text-xs text-[#53654D] font-mono-tabular">
                      {formatDate(ord.orderDate)}
                    </td>
                    <td className="px-6 py-3.5 text-xs text-[#2E5126]">
                      {ord.items.map((i) => `${i.productName} (×${i.quantity})`).join(', ')}
                    </td>
                    <td className="px-6 py-3.5 text-right font-mono-tabular font-medium">
                      {formatCurrency(ord.totalAmount)}
                    </td>
                    <td className="px-6 py-3.5 text-xs font-medium text-[#4F773E]">
                      {ord.orderStatus}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <Link
                        to={`/account/orders/${ord.id}`}
                        className="text-xs font-medium text-[#C58917] hover:text-[#2E5126] whitespace-nowrap"
                      >
                        View Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 text-center text-sm text-[#53654D]">
            You have not placed any honey orders yet.{' '}
            <Link to="/shop" className="text-[#C58917] font-medium underline">
              Explore our shop
            </Link>
            .
          </div>
        )}
      </section>
    </div>
  );
};
