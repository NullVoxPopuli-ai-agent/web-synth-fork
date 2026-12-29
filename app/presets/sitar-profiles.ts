/**
 * The overtones of a sitar over 2 seconds, measured in the sitar of FluidR3 GM by Frank Wen
 * (https://github.com/gleitz/midi-js-soundfonts, CC BY 3.0). No recording is in here.
 *
 * The strings of a sitar lie on a flat bridge and buzz on it. That is why a gap goes down through
 * the overtones again and again, which sounds like "eeeooow".
 *
 * One word is a moment, later ones are further apart: the time is 2 s * (moment / 31) ** 2. One
 * character is an overtone, in steps of 1 dB from "0" for silence to "_" for the loudest.
 */

/** C3 */
export const LOW_SITAR = `
  h_wxrw-vakrmlezZbVXWQQ58bWJSXVVaYVVXcVUVXWC600186882540000
  h_vxrw-uYkrmkezYbVXWPQ37bWKTXVVZXUUWcVUUXVB500054650210000
  g_txqvztVjqlieyVcWXWMR01aWOUXUUYWTSUZUTUUUA100000000000000
  e_rvptwqWhplfdxTcYYUAO00YWTVVRTVVRLMURJVPP4000000000000000
  b_propsoXhnjZdvVcYXM2700UUUWQUMRUL1HMMOT980000000000000000
  Z_qpqoroZhmgZgwXcZXM0056TTQVObJOLC0NA2II000000500000000000
  Z_trsrqochnhZhwYdacQ4HMLTRKOAYJ1402IAIHHON20PGRD0000000000
  b_vsutqqejpjXjwYfcdR7H33JH67DdHNENSTAaTTWVNFU0bE0000000000
  g_yswusrgkqkWgwaeZZH4003WXJbWpVWYXWdSjTXaTXAX3fJ0000000000
  f_xtxusqhiohTbpTVQXQ1QXXaYUhRvUeYZZiYnWXXUVIV3ZM0000000000
  e_wuwsroaeihBHhMlfkeBWYQieWmSvRjadcgBjOD1000EBVH0000000000
  d_tuuqplYZeQEcwcploiRaZJjgMkOuShSTIUKcWSUXT6Z4eM0000000000
  c_mwqmniLLYgeizfsnrkTZbYhcHdGdIaIXUgdqfYYYZHdDZG0000000000
  c_iwljhaCVlnhlzgsmsmMTaJNN5ULnQkceclgqfXaNO800000000000000
  d_hujhXJOapokkzhsjshHGK4LbLjPsYoQdYfXZJJcLdKbII30000000000
  b_lrkbUgWjrrlkweralQ2IfaZcQjRpRdNBReXlibiYeE30300000000000
  e_nnhVhnYlttnjuXhMpfRcjUXZFcHUJibThoejiYbEQ100000000000000
  e_shaimpfjvslbmMmfxmZabG63GaGhLoXadjTecZjbVD00000000000000
  f_seTlqpejuqgNlTtnylLKE2A9OjHgJfI6FjjrhTZH9600000000000000
  e_sWipsshiskGTuTwpygHHC3VaOfEDMjHaWmefNNgEE600000000000000
  f_qPlstsgfjekjyauknLAYA7VUHZCfMlJ2DciqgRc68000000000000000
  g_obquwteZcsqnyamgxnTTB0BVQjIeFXKRXnkjaHfDF700000000000000
  g-gjsvuqaTtvpjtWrn_nMMI7XcKdJbPoL2CYjtfXcG9100000000000000
  i_WowxwoUjyxrdkQ-q_lHNJ9YIPjOkNfO8dpijXWkRGD00000000000000
  k_pqyyvfao_xlh-Z-qmlKTN1LXRkOcUqHcXlkwmUcMNE00000000000000
  gwqqvtmlflwnfk-aph_pQSF6ZXEbMjNgLZdqghiZiMD600000000000000
  estqtqUqgipkmmvTrp_hFLSGBTQkKANnHDSlmrWPgVC800000000000000
  irzuxpswjimxsoeY_uvlOPI4HZLbKkSdKXalhviSXI5100000000000000
  hd-uvbvxhWyzpVyXyj_rLPFDXVSoQUQrBYaspihciMIB00000000000000
  fnyqpkvtUeztcjzVgq_jNNJ1IZCWNjLcM8HdoudSiJE200000000000000
  eu_risxrQlylomvUzrpkQYD8YRMmMSUqLZTpatjMfQNB00000000000000
  ex_qZvwgflspsjpSxQ-oMTL9HcCVMgKoDXNsmjjcOF0000000000000000
`;

/** C4 */
export const HIGH_SITAR = `
  m_tpthinedfQTSIUYbeZXXTOIPOOMOK7 m_spugjmeegRUTHWZcfaYYTPGQPPMPL5
  k_ssxfomejhQVUHZafjeZaUSLTSQLTO0 f_txyetkcoiMVQXbfemiadZZVWWYKXK0
  h_tzvguiZnhVYVXciipjedWaLJLYKLD0 m_wxtitmWnjOQPPYikrkYUAUB00PFO8O
  m_-yvUwmWogEBUVTbcgdXeZVWaeYYUBD o_-_yiwncqhG006UilwtjqnlgnkbbcF0
  l-txvisdKiT18XXkot_umqfomldVA000 k_strZlYCgbRYcegqtyuinnpfX900000
  i_uspUW38ggVQbdcmpqpZhVQ20QR0000 h_tnoQghVoqfccggdgclqtdabYJ30000
  f-ribXnqEqphddaUhn_rqsga740LO000 e_oglVpsLsmgX5elwwtagaENffYYW000
  e_iIsevoaslBdYntpolLikdihYTY0U89 e_chwfvfUfkjjjkhSXhgfgVUWeYh0U00
  c_RqzjugKlvlmeYgoeleXZZlgeGM0Z00 fzft_hrGGsxndalprbXhlhbFXhdf0000
  dvjv_dffRuuEillgMenkbQblbbRd0X00 epqx_YniVpfimkcjtgfcjkaMckeR1Z00
  fgu-_QymcfzplfntpQqmeceqcehiAV10 fwx_vd-iPv-hhroOslkhknQmjiNi0300
  d_wwkgxNXwskpnirtNqlJideekab4U00 b_tqvindYltncgohkhdgjTbkOeaT0Y00
  W_qcwbcfFjucehGloHkeeeGbcGca0000 N_oixZpdEpmjkIlghdPgaXXPccBa0000
  L_knvJqUKinhCjBjkTiTbGQdTcGX0S00 L_epqXoYNdrXgOhhkZeZZWRcEbPX1000
  I_NqWbWdKmbhSfMibdUdVXCZRY9Y0000 O_dqpWlZPkpbgRgNlTfYcZXZTZNZ0K00
  L_iouRqHPipiVfBkhZgOc8PVVYNW0000 U_nfxZpfApnchJjildFebVb8ZZDa0000
`;
