import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  ShieldCheck,
  ShieldAlert,
  Cpu,
  HardDrive,
  BatteryCharging,
  Camera,
  QrCode,
  X,
  CheckCircle2,
} from 'lucide-react';
import { DevicePassport, Language } from '../types/africano';
import { t } from '../data/i18n';

interface DevicePassportCardProps {
  passport: DevicePassport;
  category: 'laptops' | 'storage' | 'ram' | 'cameras' | 'accessories';
  lang: Language;
  deviceTitle: string;
}

export function DevicePassportCard({
  passport,
  category,
  lang,
  deviceTitle,
}: DevicePassportCardProps) {
  const dict = t(lang);
  const [certOpen, setCertOpen] = useState(false);
  const isTechVerified = passport.source === 'technician_verified';
  const isStolenClean = passport.stolenCheck === 'clean';

  return (
    <>
      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131A18] p-5 space-y-4">
        {/* Header & Verification Source */}
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              {isTechVerified ? (
                <ShieldCheck className="w-5 h-5 text-[#0B6E4F] dark:text-emerald-400 shrink-0" />
              ) : (
                <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-[#F4B942] shrink-0" />
              )}
              <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
                {dict.passportTitle}
              </h3>
            </div>
            <p
              className={`text-xs font-semibold ${
                isTechVerified
                  ? 'text-[#0B6E4F] dark:text-emerald-400'
                  : 'text-amber-700 dark:text-[#F4B942]'
              }`}
            >
              {isTechVerified ? dict.passportTestedByTech : dict.passportSellerUploaded}
            </p>
            {passport.inspectorName && (
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                {passport.inspectorName} · {passport.inspectedAt}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => setCertOpen(true)}
            className="shrink-0 p-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white hover:border-[#0B6E4F] transition-colors focus-visible:outline-2 focus-visible:outline-[#0B6E4F]"
            title={dict.verifyCertificateBtn}
          >
            <QRCodeSVG
              value={passport.qrPayload}
              size={64}
              bgColor="#FFFFFF"
              fgColor="#0B6E4F"
              level="M"
            />
          </button>
        </div>

        {/* Serial & Stolen Registry Check */}
        <div className="rounded-xl bg-neutral-50 dark:bg-[#0D1311] border border-neutral-200/80 dark:border-neutral-800 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-neutral-500 dark:text-neutral-400">{dict.serialNumber}:</span>
            <span className="font-mono-num font-semibold text-neutral-900 dark:text-neutral-100">
              {passport.serialNumber}
            </span>
          </div>
          <div
            className={`flex items-center gap-1.5 font-semibold ${
              isStolenClean
                ? 'text-[#0B6E4F] dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>{isStolenClean ? dict.stolenCheckClean : dict.stolenCheckFlagged}</span>
          </div>
        </div>

        {/* Category-Specific Diagnostic Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {passport.batteryHealthPct !== undefined && (
            <div className="rounded-xl border border-neutral-200/80 dark:border-neutral-800 p-3">
              <div className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                <BatteryCharging className="w-3.5 h-3.5 text-[#0B6E4F] dark:text-emerald-400" />
                <span>{dict.batteryHealth}</span>
              </div>
              <p className="mt-1 text-base font-bold font-mono-num text-neutral-900 dark:text-neutral-100">
                {passport.batteryHealthPct}%
              </p>
            </div>
          )}

          {passport.batteryCycles !== undefined && (
            <div className="rounded-xl border border-neutral-200/80 dark:border-neutral-800 p-3">
              <div className="text-xs text-neutral-500 dark:text-neutral-400">
                {dict.batteryCycles}
              </div>
              <p className="mt-1 text-base font-bold font-mono-num text-neutral-900 dark:text-neutral-100">
                {passport.batteryCycles}
              </p>
            </div>
          )}

          {passport.smartHealthPct !== undefined && (
            <div className="rounded-xl border border-neutral-200/80 dark:border-neutral-800 p-3">
              <div className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                <HardDrive className="w-3.5 h-3.5 text-[#0B6E4F] dark:text-emerald-400" />
                <span>{dict.smartHealth}</span>
              </div>
              <p className="mt-1 text-base font-bold font-mono-num text-neutral-900 dark:text-neutral-100">
                {passport.smartHealthPct}%
              </p>
            </div>
          )}

          {passport.powerOnHours !== undefined && (
            <div className="rounded-xl border border-neutral-200/80 dark:border-neutral-800 p-3">
              <div className="text-xs text-neutral-500 dark:text-neutral-400">
                {dict.powerOnHours}
              </div>
              <p className="mt-1 text-base font-bold font-mono-num text-neutral-900 dark:text-neutral-100">
                {passport.powerOnHours.toLocaleString()} h
              </p>
            </div>
          )}

          {passport.reallocatedSectors !== undefined && (
            <div className="rounded-xl border border-neutral-200/80 dark:border-neutral-800 p-3">
              <div className="text-xs text-neutral-500 dark:text-neutral-400">
                {dict.reallocatedSectors}
              </div>
              <p className="mt-1 text-base font-bold font-mono-num text-neutral-900 dark:text-neutral-100">
                {passport.reallocatedSectors}
              </p>
            </div>
          )}

          {passport.readSpeedMbps !== undefined && (
            <div className="rounded-xl border border-neutral-200/80 dark:border-neutral-800 p-3">
              <div className="text-xs text-neutral-500 dark:text-neutral-400">
                {dict.readSpeed}
              </div>
              <p className="mt-1 text-base font-bold font-mono-num text-neutral-900 dark:text-neutral-100">
                {passport.readSpeedMbps} MB/s
              </p>
            </div>
          )}

          {passport.memoryTestPassed !== undefined && (
            <div className="rounded-xl border border-neutral-200/80 dark:border-neutral-800 p-3 col-span-2 sm:col-span-1">
              <div className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                <Cpu className="w-3.5 h-3.5 text-[#0B6E4F] dark:text-emerald-400" />
                <span>{dict.memTest}</span>
              </div>
              <p className="mt-1 text-xs font-bold text-[#0B6E4F] dark:text-emerald-400">
                {passport.memoryTestPassed ? dict.memTestPassed : dict.memTestFailed}
              </p>
            </div>
          )}

          {passport.shutterCount !== undefined && (
            <div className="rounded-xl border border-neutral-200/80 dark:border-neutral-800 p-3">
              <div className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                <Camera className="w-3.5 h-3.5 text-[#0B6E4F] dark:text-emerald-400" />
                <span>{dict.shutterCount}</span>
              </div>
              <p className="mt-1 text-base font-bold font-mono-num text-neutral-900 dark:text-neutral-100">
                {passport.shutterCount.toLocaleString()}
              </p>
            </div>
          )}

          {category === 'cameras' && (passport.sensorConditionAr || passport.sensorConditionEn) && (
            <div className="rounded-xl border border-neutral-200/80 dark:border-neutral-800 p-3 col-span-2">
              <div className="text-xs text-neutral-500 dark:text-neutral-400">
                {dict.sensorCondition}
              </div>
              <p className="mt-1 text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                {lang === 'ar' ? passport.sensorConditionAr : passport.sensorConditionEn}
              </p>
            </div>
          )}
        </div>

        {/* Technician / Seller Diagnostic Note */}
        <p className="text-xs leading-relaxed text-neutral-600 dark:text-neutral-300">
          {lang === 'ar' ? passport.notesAr : passport.notesEn}
        </p>

        <button
          type="button"
          onClick={() => setCertOpen(true)}
          className="w-full min-h-[44px] px-4 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 text-xs font-semibold text-neutral-800 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800/60 transition-colors flex items-center justify-center gap-2"
        >
          <QrCode className="w-4 h-4 text-[#0B6E4F] dark:text-emerald-400" />
          <span>{dict.verifyCertificateBtn}</span>
        </button>
      </div>

      {/* Full QR Passport Certificate Modal */}
      {certOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setCertOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#131A18] border border-neutral-200 dark:border-neutral-800 p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-mono-num text-[#0B6E4F] dark:text-emerald-400 font-semibold">
                  {passport.passportId}
                </p>
                <h4 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
                  {dict.passportTitle}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setCertOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col items-center justify-center p-5 rounded-2xl bg-neutral-50 dark:bg-[#0B100E] border border-neutral-200 dark:border-neutral-800">
              <div className="p-3 bg-white rounded-xl">
                <QRCodeSVG
                  value={passport.qrPayload}
                  size={168}
                  bgColor="#FFFFFF"
                  fgColor="#0B6E4F"
                  level="H"
                />
              </div>
              <p className="mt-3 text-xs text-neutral-500 dark:text-neutral-400">
                {dict.scanQrLabel}
              </p>
              <p className="mt-1 text-xs font-mono-num text-neutral-700 dark:text-neutral-300">
                {passport.qrPayload}
              </p>
            </div>

            <div className="space-y-2 text-xs">
              <p className="font-semibold text-neutral-900 dark:text-neutral-100">{deviceTitle}</p>
              <p className="text-neutral-600 dark:text-neutral-400">
                {dict.serialNumber}:{' '}
                <span className="font-mono-num font-semibold text-neutral-900 dark:text-neutral-100">
                  {passport.serialNumber}
                </span>
              </p>
              <p
                className={`font-semibold ${
                  isStolenClean
                    ? 'text-[#0B6E4F] dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {isStolenClean ? dict.stolenCheckClean : dict.stolenCheckFlagged}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
