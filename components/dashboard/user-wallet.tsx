"use client";

import React, { useState } from "react";
import { Transaction, Wallet } from "@/prisma/client";
import {
  ArrowUpRight,
  ArrowDownRight,
  Search,
  Clock,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { TransactionWithRefferal } from "@/types";
import WalletBalance from "./wallet-balance";
import { capitalize, estimateFee } from "@/lib/utils";
import { InfoAlert } from "./alert";

interface PageProps {
  wallet: Wallet;
  transactions: TransactionWithRefferal;
  type: "mechanic" | "user";
}

export default function UserWallet({ wallet, transactions, type }: PageProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState({ pending: 1, history: 1 });
  const ITEMS_PER_PAGE = 10;

  const balance = Number(wallet.balance);

  // Example pending transactions
  const pendingTransactions = transactions.filter(
    (tx: Transaction) => tx.creditedAt === null
  );

  // Regular transactions history
  const transactionsData = transactions
    .filter((tx: Transaction) => tx.creditedAt !== null)
    .map((item: TransactionWithRefferal) => {
      let type = "credit";
      if (
        item.type === "charge" ||
        item.type === "refund" ||
        item.type === "estimate-payment" ||
        item.type === "partial-estimate-payment" ||
        item.type === "view-charge"
      )
        type = "debit";

      let description = "Payment received from referral";
      if (item.type === "topup") description = "Wallet topup";
      if (item.type === "charge") {
        description = `Charge for creating estimate #${item.estimateId}`;
      } else if (item.type === "view-charge") {
        description = `Charge for viewing customer information for estimate #${item.estimateId}`;
      } else if (item.type === "signup-bonus") {
        description = `Signup bonus of $100`;
      } else if (
        item.type === "estimate-payment" ||
        item.type === "partial-estimate-payment"
      ) {
        description = `${capitalize(
          item.type.replaceAll("-", " ")
        )} for estimate #${item.estimateId}`;
      }

      let from = "Self";
      if (item.referralUserId) from = item.referral.name;
      if (item.type === "signup-bonus") from = "MyMechanic";

      return {
        id: item.id,
        amount: Number(item.amount),
        type,
        description,
        timestamp: new Date(item.createdAt),
        from,
      };
    });

  // Calculate total pending amount
  const totalPending = pendingTransactions.reduce(
    (sum: number, tx: Transaction) => sum + Number(tx.amount),
    0
  );

  // Format relative time
  const getRelativeTime = (date: any) => {
    date = new Date(date);
    const now: any = new Date();

    const days = Math.ceil((date - now) / (1000 * 60 * 60 * 24));
    return `Available in ${days} day${days > 1 ? "s" : ""}`;
  };

  const filteredTransactions = transactionsData.filter(
    (tx: any) =>
      tx.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.from.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Pagination calculations
  const getPaginatedData = (data: any, page: number, itemsPerPage: number) => {
    const startIndex = (page - 1) * itemsPerPage;
    return data.slice(startIndex, startIndex + itemsPerPage);
  };

  const getPageCount = (totalItems: number, itemsPerPage: number) =>
    Math.ceil(totalItems / itemsPerPage);

  const paginatedPending = getPaginatedData(
    pendingTransactions,
    currentPage.pending,
    ITEMS_PER_PAGE
  );
  const paginatedTransactions = getPaginatedData(
    filteredTransactions,
    currentPage.history,
    ITEMS_PER_PAGE
  );

  // Page change handlers
  const handlePageChange = (type: string, newPage: number) => {
    setCurrentPage((prev) => ({
      ...prev,
      [type]: newPage,
    }));
  };

  return (
    <div className="w-full max-w-4xl px-6 space-y-6 mb-5">
      {type === "mechanic" && (
        <InfoAlert
          heading=""
          content={`You are given $100 free sign up bonus which you can use for creating estimate as $${estimateFee()} will be deducted from your $100 trial balance for creating a estimate. Your account gets $100 credit/month for first 3 months.`}
        />
      )}

      {/* Main Balance Card */}
      <WalletBalance wallet={wallet} />

      {/* Pending Balance Section */}

      {type === "user" && pendingTransactions.length > 0 && (
        <div className="bg-gradient-to-br from-sky-50 to-blue-50 rounded-2xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-2">
              <Clock className="w-6 h-6 text-amber-600" />
              <h2 className="text-xl font-semibold text-gray-800">
                Pending Balance
              </h2>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Total Pending</p>
              <p className="text-2xl font-bold text-amber-600">
                $
                {totalPending.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                })}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {paginatedPending.map((item: TransactionWithRefferal) => (
              <div
                key={item.id}
                className="p-4 rounded-xl bg-white border border-amber-100 hover:shadow-md transition-all duration-300 transform hover:-translate-y-1"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <h3 className="font-medium text-gray-800">
                        {item.referralUserId ? "Refferal" : "Topup"}
                      </h3>
                      <span className="px-2 py-1 rounded-full bg-amber-100 text-amber-600 text-xs">
                        {getRelativeTime(item.availableAt)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">
                      From: {item.referral ? item.referral.name : ""}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-amber-600">
                      +${item.amount}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(item.availableAt).toLocaleDateString("en-US")}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <PaginationNav
            currentPage={currentPage.pending}
            totalPages={getPageCount(
              pendingTransactions.length,
              ITEMS_PER_PAGE
            )}
            onPageChange={(page: number) => handlePageChange("pending", page)}
            type="pending"
          />
        </div>
      )}

      {/* Transaction History Section */}
      {transactionsData.length > 0 && (
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-800">
              Transaction History
            </h2>
            <div className="relative">
              <input
                type="text"
                placeholder="Search transactions..."
                className="pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-300"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage((prev) => ({ ...prev, history: 1 })); // Reset to first page on search
                }}
              />
              <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
            </div>
          </div>

          <>
            <div className="space-y-4">
              {paginatedTransactions.map((tx: any) => (
                <div
                  key={tx.id}
                  className="p-4 rounded-xl border border-gray-100 hover:shadow-md transition-all duration-300 transform hover:-translate-y-1"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          tx.type === "credit"
                            ? "bg-emerald-100"
                            : "bg-rose-100"
                        }`}
                      >
                        {tx.type === "credit" ? (
                          <ArrowUpRight className="w-5 h-5 text-emerald-600" />
                        ) : (
                          <ArrowDownRight className="w-5 h-5 text-rose-600" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">
                          {tx.description}
                        </p>
                        <p className="text-sm text-gray-500">From: {tx.from}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p
                        className={`font-semibold ${
                          tx.type === "credit"
                            ? "text-emerald-600"
                            : "text-rose-600"
                        }`}
                      >
                        {tx.type === "credit" ? "+" : "-"}$
                        {tx.amount.toFixed(2)}
                      </p>
                      <p className="text-sm text-gray-500">
                        {tx.timestamp.toLocaleDateString("en-US")}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <PaginationNav
              currentPage={currentPage.history}
              totalPages={getPageCount(
                filteredTransactions.length,
                ITEMS_PER_PAGE
              )}
              onPageChange={(page: number) => handlePageChange("history", page)}
              type="history"
            />
          </>
        </div>
      )}
    </div>
  );
}

// Navigation component
const PaginationNav = ({
  currentPage,
  totalPages,
  onPageChange,
  type,
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: any;
  type: string;
}) => (
  <div className="flex items-center justify-between mt-4 border-t pt-4">
    <button
      onClick={() => onPageChange(currentPage - 1)}
      disabled={currentPage === 1}
      className={`flex items-center space-x-1 ${
        currentPage === 1
          ? "text-gray-400 cursor-not-allowed"
          : "text-[#1e69b8] hover:text-[#154c85]"
      }`}
    >
      <ChevronLeft className="w-4 h-4" />
      <span>Previous</span>
    </button>
    <span className="text-sm text-gray-600">
      Page {currentPage} of {totalPages}
    </span>
    <button
      onClick={() => onPageChange(currentPage + 1)}
      disabled={currentPage === totalPages}
      className={`flex items-center space-x-1 ${
        currentPage === totalPages
          ? "text-gray-400 cursor-not-allowed"
          : "text-[#1e69b8] hover:text-[#154c85]"
      }`}
    >
      <span>Next</span>
      <ChevronRight className="w-4 h-4" />
    </button>
  </div>
);
