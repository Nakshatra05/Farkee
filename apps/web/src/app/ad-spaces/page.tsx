"use client"

import { useEffect, useState } from "react"
import { useAccount } from 'wagmi'
import { keccak256, encodeFunctionData } from 'viem'

const GS_TOKEN_ABI = [
  {
    name: 'transferAndCall',
    type: 'function',
    inputs: [
      { name: 'to', type: 'address' },
      { name: 'value', type: 'uint256' },
      { name: 'data', type: 'bytes' },
    ],
    outputs: [{ name: 'success', type: 'bool' }],
  },
]

const MARKETPLACE_ABI = [
  {
    name: 'buy',
    type: 'function',
    inputs: [
      { name: 'fid', type: 'uint256' },
      { name: 'adType', type: 'uint8' },
      { name: 'textHash', type: 'bytes32' },
    ],
    outputs: [],
  },
]

export default function AdSpacesPage() {
  const [adSpaces, setAdSpaces] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [text, setText] = useState('')
  const [selectedAd, setSelectedAd] = useState<{fid:number, types:number} | null>(null)
  const { address } = useAccount()

  const GS_TOKEN = process.env.NEXT_PUBLIC_GS_TOKEN_ADDRESS || ''
  const MARKETPLACE = process.env.NEXT_PUBLIC_MARKETPLACE_ADDRESS || ''

  useEffect(() => { fetchList() }, [])

  async function fetchList() {
    const res = await fetch('/api/ad-spaces')
    const json = await res.json()
    setAdSpaces(json.result || [])
  }

  async function buyAd(fid: number, adType: number) {
    if (!GS_TOKEN || !MARKETPLACE) {
      alert('Set NEXT_PUBLIC_GS_TOKEN_ADDRESS and NEXT_PUBLIC_MARKETPLACE_ADDRESS')
      return
    }
    if (!text) {
      alert('Enter the text for the cast before buying')
      return
    }

    setLoading(true)
    try {
      // compute text hash
      const textHash = keccak256(new TextEncoder().encode(text))

      // prepare marketplace calldata: buy(fid, adType, textHash)
      const buyCalldata = encodeFunctionData({ abi: MARKETPLACE_ABI as any, functionName: 'buy', args: [BigInt(fid), adType, textHash] })

      // now call transferAndCall on GS token: transferAndCall(marketplace, price, buyCalldata)
      const price = adSpaces.find((a) => a.fid === fid)?.price || 0

      const transferCallCalldata = encodeFunctionData({ abi: GS_TOKEN_ABI as any, functionName: 'transferAndCall', args: [MARKETPLACE as `0x${string}`, BigInt(price), buyCalldata] })

      // For simplicity use the browser provider and request the transaction via eth_sendTransaction
      const provider = (window as any).ethereum
      if (!provider) throw new Error('No browser wallet provider')
      if (!address) throw new Error('Wallet not connected')

      const tx = await provider.request({
        method: 'eth_sendTransaction',
        params: [{
          from: address,
          to: GS_TOKEN,
          data: transferCallCalldata ? transferCallCalldata : '0x',
          value: '0x0'
        }]
      })

      // NOTE: Above is a simplified flow and may need adjustment based on token contract specifics.

      // notify backend of redemption
      await fetch('/api/redeem', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fid, buyer: address, adType, text, txHash: tx }) })

      alert('Purchase sent. TX: ' + tx)
      fetchList()
    } catch (err) {
      console.error(err)
      alert(String(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container py-12">
      <h1 className="text-2xl font-bold mb-4">Ad Spaces</h1>
      <div className="mb-4">
        <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Enter cast text to buy an ad with" className="w-full p-2 border rounded" />
      </div>
      <div className="grid grid-cols-1 gap-4">
        {adSpaces.map((a:any) => (
          <div key={a.fid} className="p-4 border rounded flex justify-between items-center">
            <div>
              <div className="font-medium">FID: {a.fid}</div>
              <div className="text-sm">Price: {a.price}</div>
              <div className="text-sm">Types Bitmap: {a.typesBitmap}</div>
            </div>
            <div className="flex gap-2">
              {/* render buy buttons for types present in typesBitmap */}
              {[0,1,2,3,4].map((t) => (
                (a.typesBitmap & (1<<t)) ? (
                  <button key={t} onClick={() => buyAd(a.fid, t)} className="px-3 py-1 rounded bg-blue-600 text-white" disabled={loading}>Buy type {t}</button>
                ) : null
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
