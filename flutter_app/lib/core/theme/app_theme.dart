import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class AfricanoColors {
  static const Color primaryGreen = Color(0xFF0B6E4F);
  static const Color accentGold = Color(0xFFF4B942);
  static const Color lightCanvas = Color(0xFFF8F9FA);
  static const Color darkCanvas = Color(0xFF0B100E);
  static const Color darkSurface = Color(0xFF131A18);
}

class AppTheme {
  static ThemeData light() {
    final base = ThemeData(
      useMaterial3: true,
      brightness: Brightness.light,
      colorSchemeSeed: AfricanoColors.primaryGreen,
      scaffoldBackgroundColor: AfricanoColors.lightCanvas,
    );
    return base.copyWith(
      textTheme: GoogleFonts.cairoTextTheme(base.textTheme),
      appBarTheme: const AppBarTheme(
        backgroundColor: Colors.white,
        foregroundColor: Color(0xFF111815),
        elevation: 0,
      ),
    );
  }

  static ThemeData dark() {
    final base = ThemeData(
      useMaterial3: true,
      brightness: Brightness.dark,
      colorSchemeSeed: AfricanoColors.primaryGreen,
      scaffoldBackgroundColor: AfricanoColors.darkCanvas,
    );
    return base.copyWith(
      textTheme: GoogleFonts.cairoTextTheme(base.textTheme),
      cardColor: AfricanoColors.darkSurface,
      appBarTheme: const AppBarTheme(
        backgroundColor: AfricanoColors.darkSurface,
        foregroundColor: Color(0xFFF1F5F3),
        elevation: 0,
      ),
    );
  }
}
