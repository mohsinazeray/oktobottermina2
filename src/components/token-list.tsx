'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpDown, Star, BarChart2, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getTrendingCoins, type CryptoToken } from '@/lib/api';
import { useWatchlist } from '@/hooks/use-watchlist';
import { useToast } from '@/hooks/use-toast';

export function TokenList() {
  const [tokens, setTokens] = useState<CryptoToken[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toggleWatchlist, isInWatchlist } = useWatchlist();
  const { toast } = useToast();

  useEffect(() => {
    async function fetchTokens() {
      try {
        setLoading(true);
        const data = await getTrendingCoins();
        setTokens(data);
      } catch (err) {
        setError('Failed to fetch tokens');
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    fetchTokens();
    const interval = setInterval(fetchTokens, 60000); // Refresh every minute
    return () => clearInterval(interval);
  }, []);

  const formatPrice = (price: number) => {
    if (price < 0.01) {
      return `$${price.toFixed(6)}`;
    }
    if (price < 1) {
      return `$${price.toFixed(4)}`;
    }
    return `$${price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const formatMarketCap = (cap: number) => {
    if (cap >= 1000000000) {
      return `$${(cap / 1000000000).toFixed(2)}B`;
    }
    if (cap >= 1000000) {
      return `$${(cap / 1000000).toFixed(2)}M`;
    }
    return `$${(cap / 1000).toFixed(2)}K`;
  };

  const PercentChange = ({ value }: { value?: number }) => {
    if (value === undefined || value === null) return <span className="text-gray-600">-</span>;

    const isPositive = value > 0;
    const isNeutral = value === 0;

    return (
      <span
        className={`font-medium tabular-nums ${
          isNeutral
            ? 'text-gray-500'
            : isPositive
            ? 'text-green-400'
            : 'text-red-400'
        }`}
      >
        {isPositive && '+'}{value.toFixed(1)}%
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-purple-500 mx-auto mb-3" />
          <p className="text-gray-400">Loading tokens...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <p className="text-red-400 mb-2">{error}</p>
          <Button onClick={() => window.location.reload()} variant="outline" size="sm">
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Table header */}
      <div className="sticky top-0 bg-[#0a0b0d] border-b border-gray-800/50 z-20">
        <div className="grid grid-cols-12 gap-4 px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
          <div className="col-span-1 flex items-center gap-2">
            Rank
          </div>
          <div className="col-span-2">Token</div>
          <div className="col-span-1 flex items-center gap-1">
            Price
            <Button variant="ghost" size="icon" className="h-4 w-4 p-0 text-gray-500 hover:text-gray-300">
              <ArrowUpDown className="h-3 w-3" />
            </Button>
          </div>
          <div className="col-span-1 text-center">1h</div>
          <div className="col-span-1 text-center">24h</div>
          <div className="col-span-1 text-center">7d</div>
          <div className="col-span-2 text-right">Market Cap</div>
          <div className="col-span-2 text-right">Volume 24h</div>
          <div className="col-span-1 text-center">Actions</div>
        </div>
      </div>

      {/* Table body */}
      <div className="divide-y divide-gray-800/30">
        {tokens.map((token) => (
          <Link
            key={token.id}
            href={`/token/${token.id}`}
            className="grid grid-cols-12 gap-4 px-4 py-4 hover:bg-gray-900/40 transition-all group cursor-pointer"
          >
            {/* Rank & Icons */}
            <div className="col-span-1 flex items-center gap-2">
              <span className="text-sm text-gray-500 font-medium w-8">{token.market_cap_rank || '-'}</span>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  variant="ghost"
                  size="icon"
                  className={`h-6 w-6 p-0 hover:bg-gray-800 ${isInWatchlist(token.id) ? 'text-yellow-400' : 'hover:text-yellow-400'}`}
                  onClick={(e: React.MouseEvent) => {
                    e.preventDefault();
                    const wasInWatchlist = isInWatchlist(token.id);
                    toggleWatchlist(token.id);
                    toast({
                      title: wasInWatchlist ? 'Removed from watchlist' : 'Added to watchlist',
                      description: wasInWatchlist ? `${token.symbol.toUpperCase()} removed` : `${token.symbol.toUpperCase()} added to your watchlist`,
                    });
                  }}
                >
                  <Star className={`h-3 w-3 ${isInWatchlist(token.id) ? 'fill-current' : ''}`} />
                </Button>
              </div>
            </div>

            {/* Token info */}
            <div className="col-span-2 flex items-center gap-3">
              <div className="relative w-10 h-10 rounded-full overflow-hidden bg-gray-800 flex-shrink-0">
                {token.image ? (
                  <Image
                    src={token.image}
                    alt={token.name}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white font-bold text-sm bg-gradient-to-br from-purple-500 to-blue-500">
                    {token.symbol.substring(0, 2).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-white truncate">{token.symbol.toUpperCase()}</span>
                  <Badge variant="outline" className="bg-gray-800/50 text-gray-500 border-gray-700 text-xs px-1.5 py-0">
                    #{token.market_cap_rank}
                  </Badge>
                </div>
                <div className="text-xs text-gray-500 truncate">{token.name}</div>
              </div>
            </div>

            {/* Price */}
            <div className="col-span-1 flex flex-col justify-center">
              <span className="text-white font-semibold">{formatPrice(token.current_price)}</span>
            </div>

            {/* 1h change */}
            <div className="col-span-1 flex items-center justify-center">
              <PercentChange value={token.price_change_percentage_1h_in_currency} />
            </div>

            {/* 24h change */}
            <div className="col-span-1 flex items-center justify-center">
              <PercentChange value={token.price_change_percentage_24h} />
            </div>

            {/* 7d change */}
            <div className="col-span-1 flex items-center justify-center">
              <PercentChange value={token.price_change_percentage_7d_in_currency} />
            </div>

            {/* Market Cap */}
            <div className="col-span-2 flex items-center justify-end">
              <span className="text-sm text-gray-300 font-medium">{formatMarketCap(token.market_cap)}</span>
            </div>

            {/* Volume */}
            <div className="col-span-2 flex items-center justify-end">
              <span className="text-sm text-gray-400">{formatMarketCap(token.total_volume)}</span>
            </div>

            {/* Actions */}
            <div className="col-span-1 flex items-center justify-center">
              <Button
                variant="outline"
                size="sm"
                className="h-7 px-3 text-xs opacity-0 group-hover:opacity-100 transition-opacity bg-purple-600/20 border-purple-500/50 text-purple-400 hover:bg-purple-600/30"
                onClick={(e: React.MouseEvent) => {
                  e.preventDefault();
                  console.log('Trade:', token.id);
                }}
              >
                Trade
              </Button>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
