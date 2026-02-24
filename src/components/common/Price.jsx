import React from 'react';

// Get currency symbol from local storage or default to ₹
const getCurrencySymbol = () => {
    return localStorage.getItem('vira_currency_symbol') || '₹';
};

const Price = ({ amount, className = "" }) => {
    const symbol = getCurrencySymbol();
    const value = Number(amount || 0).toFixed(2);

    return (
        <span className={`font-mono ${className}`}>
            {symbol}{value}
        </span>
    );
};

export default Price;
