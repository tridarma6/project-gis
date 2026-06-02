package database

import (
	"log"

	"gorm.io/gorm"

	"github.com/indim/bengkel-gis/internal/models"
)

type regionCoord struct {
	Lat float64
	Lng float64
}

var provinceCoords = map[string]regionCoord{
	"Aceh":                {5.5500, 95.3200},
	"Sumatera Utara":      {2.1200, 99.5500},
	"Sumatera Barat":      {-0.9100, 100.3700},
	"Riau":                {0.5100, 101.4500},
	"Kepulauan Riau":      {3.9400, 108.1400},
	"Jambi":               {-1.5900, 103.6100},
	"Bengkulu":            {-3.8000, 102.2600},
	"Sumatera Selatan":    {-3.3200, 104.3700},
	"Lampung":             {-5.4000, 105.2600},
	"Bangka Belitung":     {-2.7400, 106.4400},
	"Kalimantan Barat":    {-0.0400, 109.3300},
	"Kalimantan Tengah":   {-1.5000, 113.3800},
	"Kalimantan Selatan":  {-3.0000, 115.2000},
	"Kalimantan Timur":    {0.5400, 117.3300},
	"Kalimantan Utara":    {3.0000, 116.2000},
	"Banten":              {-6.1200, 106.1500},
	"DKI Jakarta":         {-6.2100, 106.8500},
	"Jawa Barat":          {-6.9200, 107.6200},
	"Jawa Tengah":         {-7.1500, 110.1400},
	"DI Yogyakarta":       {-7.8000, 110.3600},
	"Jawa Timur":          {-7.2500, 112.7600},
	"Bali":                {-8.3400, 115.0900},
	"Nusa Tenggara Barat": {-8.5800, 116.3200},
	"Nusa Tenggara Timur": {-10.1800, 123.5800},
	"Sulawesi Utara":      {1.3700, 124.8100},
	"Gorontalo":           {0.5400, 123.0600},
	"Sulawesi Tengah":     {-0.9000, 121.3100},
	"Sulawesi Barat":      {-2.6000, 119.2500},
	"Sulawesi Selatan":    {-5.1200, 119.5500},
	"Sulawesi Tenggara":   {-4.0000, 122.0000},
	"Maluku":              {-3.7000, 128.1700},
	"Maluku Utara":        {0.7900, 127.3800},
	"Papua Barat Daya":    {-1.1000, 131.0000},
	"Papua Barat":         {-1.0000, 134.0000},
	"Papua":               {-4.0000, 138.0000},
	"Papua Selatan":       {-6.0000, 140.0000},
	"Papua Tengah":        {-4.0000, 136.0000},
	"Papua Pegunungan":    {-4.5000, 139.0000},
}

var cityCoords = map[string]regionCoord{
	"Kota Bandung":              {-6.9175, 107.6191},
	"Kota Bekasi":               {-6.2400, 106.9900},
	"Kota Bogor":                {-6.6000, 106.8000},
	"Kota Depok":                {-6.4000, 106.8200},
	"Kota Cimahi":               {-6.8800, 107.5400},
	"Kabupaten Bandung Barat":   {-6.8500, 107.5200},
	"Kabupaten Bandung":         {-7.0000, 107.7000},
	"Kabupaten Bogor":           {-6.6000, 106.8000},
	"Kabupaten Bekasi":          {-6.2500, 107.0000},
	"Kabupaten Cianjur":         {-6.8200, 107.1400},
	"Kabupaten Garut":           {-7.2300, 107.9000},
	"Kabupaten Tasikmalaya":     {-7.3300, 108.2100},
	"Kota Tasikmalaya":          {-7.3300, 108.2100},
	"Kabupaten Sumedang":        {-6.8600, 107.9200},
	"Kabupaten Indramayu":       {-6.3500, 108.3200},
	"Kabupaten Cirebon":         {-6.7200, 108.5600},
	"Kota Cirebon":              {-6.7200, 108.5600},
	"Kota Sukabumi":             {-6.9200, 106.9300},
	"Kabupaten Sukabumi":        {-6.9200, 106.9300},
	"Kabupaten Kuningan":        {-6.9800, 108.4800},
	"Kabupaten Majalengka":      {-6.8400, 108.2300},
	"Kabupaten Karawang":        {-6.2700, 107.3000},
	"Kabupaten Subang":          {-6.5700, 107.7600},
	"Kabupaten Purwakarta":      {-6.5600, 107.4300},
	"Kota Banjar":               {-7.3700, 108.5400},
	"Kabupaten Pangandaran":     {-7.6800, 108.6600},
	"Jakarta Pusat":             {-6.1800, 106.8300},
	"Jakarta Utara":             {-6.1300, 106.8800},
	"Jakarta Barat":             {-6.1700, 106.7500},
	"Jakarta Selatan":           {-6.2600, 106.8000},
	"Jakarta Timur":             {-6.2200, 106.9000},
	"Kepulauan Seribu":          {-5.6000, 106.5800},
	"Kabupaten Tangerang":       {-6.2000, 106.6000},
	"Kota Tangerang":            {-6.1800, 106.6300},
	"Kota Tangerang Selatan":    {-6.2900, 106.7100},
	"Kota Cilegon":              {-6.0200, 106.0500},
	"Kabupaten Serang":          {-6.1200, 106.1500},
	"Kota Serang":               {-6.1200, 106.1500},
	"Kabupaten Lebak":           {-6.5600, 106.2500},
	"Kabupaten Pandeglang":      {-6.6300, 105.8200},
	"Kota Semarang":             {-7.0000, 110.4100},
	"Kota Surakarta":            {-7.5700, 110.8200},
	"Kota Magelang":             {-7.4800, 110.2200},
	"Kota Pekalongan":           {-6.8900, 109.6700},
	"Kota Tegal":                {-6.8700, 109.1300},
	"Kota Yogyakarta":           {-7.8000, 110.3600},
	"Kabupaten Sleman":          {-7.7100, 110.3800},
	"Kabupaten Bantul":          {-7.8800, 110.3300},
	"Kabupaten Gunung Kidul":    {-7.9800, 110.6000},
	"Kabupaten Kulon Progo":     {-7.8300, 110.1600},
	"Kota Surabaya":             {-7.2600, 112.7500},
	"Kota Malang":               {-7.9800, 112.6300},
	"Kota Medan":                {3.5900, 98.6700},
	"Kota Makassar":             {-5.1400, 119.4200},
	"Kabupaten Badung":          {-8.5800, 115.1800},
	"Kabupaten Bangli":          {-8.4200, 115.3500},
	"Kabupaten Buleleng":        {-8.1200, 115.1000},
	"Kabupaten Gianyar":         {-8.5400, 115.3300},
	"Kabupaten Jembrana":        {-8.3300, 114.6700},
	"Kabupaten Karangasem":      {-8.3900, 115.6000},
	"Kabupaten Klungkung":       {-8.5500, 115.4000},
	"Kabupaten Tabanan":         {-8.5500, 115.1000},
	"Kota Denpasar":             {-8.6500, 115.2200},
}

var districtCoords = map[string]regionCoord{
	"Andir":               {-6.9070, 107.5950},
	"Antapani":            {-6.9100, 107.6500},
	"Arcamanik":           {-6.9140, 107.6770},
	"Astanaanyar":         {-6.9200, 107.6050},
	"Babakan Ciparay":     {-6.9270, 107.5980},
	"Bandung Kidul":       {-6.9450, 107.6320},
	"Bandung Kulon":       {-6.9200, 107.5780},
	"Bandung Wetan":       {-6.9000, 107.6130},
	"Batununggal":         {-6.9200, 107.6220},
	"Bojongloa Kaler":     {-6.9300, 107.5880},
	"Bojongloa Kidul":     {-6.9400, 107.5850},
	"Buahbatu":            {-6.9370, 107.6530},
	"Cibeunying Kaler":    {-6.8930, 107.6350},
	"Cibeunying Kidul":    {-6.9030, 107.6370},
	"Cibiru":              {-6.9180, 107.6980},
	"Cicadas":             {-6.9110, 107.6260},
	"Cicendo":             {-6.9020, 107.5950},
	"Cidadap":             {-6.8600, 107.5970},
	"Cinambo":             {-6.9320, 107.7070},
	"Coblong":             {-6.8950, 107.6140},
	"Gedebage":            {-6.9450, 107.6970},
	"Kiaracondong":        {-6.9280, 107.6420},
	"Lengkong":            {-6.9280, 107.6200},
	"Mandala Jati":        {-6.9100, 107.6750},
	"Panyileukan":         {-6.9350, 107.7100},
	"Rancasari":           {-6.9500, 107.6700},
	"Regol":               {-6.9320, 107.6080},
	"Sukajadi":            {-6.8920, 107.5900},
	"Sukasari":            {-6.8750, 107.5830},
	"Sumur Bandung":       {-6.9130, 107.6080},
	"Ujung Berung":        {-6.9100, 107.7100},
	"Arjasari":            {-7.0400, 107.6500},
	"Baleendah":           {-7.0000, 107.6200},
	"Banjaran":            {-7.0500, 107.5800},
	"Bojongsoang":         {-6.9800, 107.6400},
	"Cangkuang":           {-7.0400, 107.6000},
	"Cicalengka":          {-6.9800, 107.7500},
	"Cikancung":           {-7.0000, 107.7000},
	"Cilengkrang":         {-6.8700, 107.7200},
	"Cileunyi":            {-6.9400, 107.7300},
	"Cimaung":             {-7.0900, 107.5600},
	"Cimenyan":            {-6.8800, 107.6500},
	"Ciparay":             {-7.0300, 107.5700},
	"Ciwidey":             {-7.1300, 107.4300},
	"Dayeuhkolot":         {-6.9700, 107.6000},
	"Ibun":                {-7.0800, 107.6600},
	"Katapang":            {-7.0000, 107.5900},
	"Kertasari":           {-7.0800, 107.7000},
	"Kutawaringin":        {-7.0300, 107.5400},
	"Majalaya":            {-7.0500, 107.7300},
	"Margaasih":           {-6.9600, 107.5800},
	"Margahayu":           {-6.9700, 107.5700},
	"Nagreg":              {-7.0100, 107.7500},
	"Pacet":               {-7.1300, 107.5700},
	"Pameungpeuk":         {-7.0200, 107.6100},
	"Pasirjambu":          {-7.1000, 107.5000},
	"Paseh":               {-7.0200, 107.8000},
	"Pangalengan":         {-7.1900, 107.5800},
	"Rancabali":           {-7.1700, 107.5900},
	"Soreang":             {-7.0200, 107.5200},
	"Solokan Jeruk":       {-7.0100, 107.6900},
	"Batujajar":           {-6.9000, 107.4900},
	"Cihampelas":          {-6.9300, 107.4800},
	"Cikalongwetan":       {-6.7400, 107.4300},
	"Cililin":             {-6.9700, 107.4300},
	"Cipatat":             {-6.8300, 107.4000},
	"Cipeundeuy":          {-6.7900, 107.3500},
	"Cipongkor":            {-6.8000, 107.3200},
	"Cisarua":             {-6.8200, 107.5400},
	"Gununghalu":           {-7.0500, 107.3500},
	"Lembang":             {-6.8100, 107.6200},
	"Ngamprah":            {-6.8500, 107.5100},
	"Padalarang":          {-6.8500, 107.4700},
	"Parongpong":          {-6.8200, 107.5900},
	"Rongga":              {-6.9500, 107.4800},
	"Saguling":            {-6.9200, 107.3700},
	"Sindangkerta":        {-6.9800, 107.3800},
	"Cimahi Selatan":      {-6.9000, 107.5300},
	"Cimahi Tengah":       {-6.8800, 107.5400},
	"Cimahi Utara":        {-6.8600, 107.5500},
	"Bantar Gebang":       {-6.3400, 106.9900},
	"Bekasi Barat":        {-6.2400, 106.9700},
	"Bekasi Selatan":      {-6.2600, 106.9800},
	"Bekasi Timur":        {-6.2400, 107.0200},
	"Bekasi Utara":        {-6.2100, 106.9900},
	"Jatiasih":            {-6.2900, 106.9600},
	"Jatisampurna":        {-6.3200, 106.9500},
	"Medan Satria":        {-6.2600, 107.0100},
	"Mustika Jaya":        {-6.3100, 107.0000},
	"Pondok Gede":         {-6.2800, 106.9300},
	"Pondok Melati":       {-6.3100, 106.9400},
	"Rawalumbu":           {-6.2800, 107.0000},
	"Bogor Barat":         {-6.5800, 106.7700},
	"Bogor Selatan":       {-6.6200, 106.7900},
	"Bogor Tengah":        {-6.5900, 106.7900},
	"Bogor Timur":         {-6.6000, 106.8000},
	"Bogor Utara":         {-6.5700, 106.8000},
	"Tanah Sareal":        {-6.5600, 106.7800},
	"Cilandak":            {-6.2880, 106.7960},
	"Jagakarsa":           {-6.3330, 106.8300},
	"Kebayoran Baru":      {-6.2420, 106.7820},
	"Kebayoran Lama":      {-6.2460, 106.7630},
	"Mampang Prapatan":    {-6.2490, 106.8180},
	"Pancoran":            {-6.2430, 106.8400},
	"Pasar Minggu":        {-6.2880, 106.8440},
	"Pesanggrahan":        {-6.3000, 106.7700},
	"Setia Budi":          {-6.2240, 106.8300},
	"Tebet":               {-6.2260, 106.8570},
	"Cakung":              {-6.1850, 106.9550},
	"Jakarta Timur|Cipayung": {-6.3250, 106.9010},
	"Ciracas":             {-6.3300, 106.8730},
	"Duren Sawit":         {-6.2270, 106.9160},
	"Jatinegara":          {-6.2160, 106.8700},
	"Kramat Jati":         {-6.2760, 106.8760},
	"Makasar":             {-6.2620, 106.8920},
	"Matraman":            {-6.2120, 106.8600},
	"Pasar Rebo":          {-6.3270, 106.8570},
	"Pulo Gadung":         {-6.1910, 106.8940},
	"Cempaka Putih":       {-6.1780, 106.8700},
	"Gambir":              {-6.1770, 106.8300},
	"Johar Baru":          {-6.1830, 106.8620},
	"Kemayoran":           {-6.1630, 106.8500},
	"Menteng":             {-6.1940, 106.8330},
	"Senen":               {-6.1750, 106.8430},
	"Tanah Abang":         {-6.1910, 106.8100},
	"Cengkareng":          {-6.1430, 106.7270},
	"Grogol Petamburan":   {-6.1520, 106.7900},
	"Kalideres":           {-6.1390, 106.7030},
	"Kebon Jeruk":         {-6.2000, 106.7700},
	"Kembangan":           {-6.1850, 106.7480},
	"Palmerah":            {-6.2090, 106.7930},
	"Taman Sari":          {-6.1490, 106.8180},
	"Tambora":             {-6.1450, 106.8080},
	"Cilincing":           {-6.1200, 106.9300},
	"Koja":                {-6.1170, 106.9050},
	"Kelapa Gading":       {-6.1510, 106.9100},
	"Pademangan":          {-6.1360, 106.8450},
	"Penjaringan":         {-6.1120, 106.7870},
	"Tanjung Priok":       {-6.1120, 106.8800},
	"Batuceper":           {-6.1780, 106.6600},
	"Benda":               {-6.1330, 106.6700},
	"Cibodas":             {-6.2100, 106.6300},
	"Ciledug":             {-6.2450, 106.6800},
	"Cipondoh":            {-6.2300, 106.6600},
	"Jatiuwung":           {-6.2000, 106.6100},
	"Karang Tengah":       {-6.2080, 106.6960},
	"Karawaci":            {-6.1900, 106.6400},
	"Larangan":            {-6.2600, 106.7200},
	"Neglasari":           {-6.1470, 106.6400},
	"Periuk":              {-6.1500, 106.6300},
	"Pinang":              {-6.2200, 106.6800},
	"Tangerang":           {-6.1770, 106.6300},
	"Ciputat":             {-6.3100, 106.7400},
	"Ciputat Timur":       {-6.3200, 106.7600},
	"Pamulang":            {-6.3420, 106.7300},
	"Pondok Aren":         {-6.2900, 106.7000},
	"Serpong":             {-6.3110, 106.6700},
	"Serpong Utara":       {-6.2700, 106.6600},
	"Setu":                {-6.3550, 106.6500},
	"Beji":                {-6.3800, 106.8200},
	"Bojongsari":          {-6.4000, 106.7300},
	"Cilodong":            {-6.4400, 106.8200},
	"Cimanggis":           {-6.3700, 106.8600},
	"Cinere":              {-6.3300, 106.7800},
	"Cipayung":            {-6.4200, 106.7500},
	"Limo":                {-6.3500, 106.7700},
	"Pancoran Mas":        {-6.4000, 106.8000},
	"Sawangan":            {-6.4000, 106.7700},
	"Sukmajaya":           {-6.3900, 106.8600},
	"Tapos":               {-6.4200, 106.8800},
	"Banyumanik":          {-7.0600, 110.4050},
	"Candisari":           {-7.0000, 110.4200},
	"Gajahmungkur":        {-7.0000, 110.4000},
	"Gayamsari":           {-6.9800, 110.4400},
	"Genuk":               {-6.9600, 110.4700},
	"Gunungpati":          {-7.0800, 110.3500},
	"Mijen":               {-7.0600, 110.3100},
	"Ngaliyan":            {-7.0000, 110.3400},
	"Pedurungan":          {-6.9900, 110.4600},
	"Semarang Barat":      {-6.9800, 110.3800},
	"Semarang Selatan":    {-7.0100, 110.4100},
	"Semarang Tengah":     {-6.9900, 110.4200},
	"Semarang Timur":      {-6.9700, 110.4400},
	"Semarang Utara":      {-6.9600, 110.4100},
	"Tembalang":           {-7.0400, 110.4500},
	"Tugu":                {-6.9700, 110.3200},
	"Asemrowo":            {-7.2300, 112.7000},
	"Benowo":              {-7.2300, 112.6700},
	"Bubutan":             {-7.2500, 112.7400},
	"Bulak":               {-7.2300, 112.7900},
	"Dukuh Pakis":         {-7.2800, 112.7200},
	"Gayungan":            {-7.3300, 112.7200},
	"Genteng":             {-7.2600, 112.7450},
	"Gubeng":              {-7.2700, 112.7500},
	"Gunung Anyar":        {-7.3300, 112.7800},
	"Jambangan":           {-7.3200, 112.7000},
	"Karang Pilang":       {-7.3300, 112.6900},
	"Kenjeran":            {-7.2300, 112.7800},
	"Krembangan":          {-7.2300, 112.7200},
	"Lakarsantri":         {-7.3000, 112.6400},
	"Mulyorejo":           {-7.2600, 112.7800},
	"Pabean Cantian":      {-7.2300, 112.7300},
	"Pakal":               {-7.2500, 112.6200},
	"Rungkut":             {-7.3200, 112.7800},
	"Sambikerep":          {-7.2900, 112.6600},
	"Sawahan":             {-7.2600, 112.7300},
	"Semampir":            {-7.2300, 112.7500},
	"Simokerto":           {-7.2400, 112.7600},
	"Sukolilo":            {-7.2900, 112.7900},
	"Sukomanunggal":       {-7.2700, 112.7000},
	"Tambaksari":          {-7.2500, 112.7700},
	"Tandes":              {-7.2500, 112.6600},
	"Tegalsari":           {-7.2800, 112.7300},
	"Tenggilis Mejoyo":    {-7.3000, 112.7600},
	"Wiyung":              {-7.3100, 112.6800},
	"Wonocolo":            {-7.3100, 112.7300},
	"Wonokromo":           {-7.2900, 112.7400},
	"Danurejan":           {-7.7950, 110.3700},
	"Gedongtengen":        {-7.7900, 110.3600},
	"Gondokusuman":        {-7.7850, 110.3750},
	"Gondomanan":          {-7.8000, 110.3700},
	"Jetis":               {-7.7800, 110.3600},
	"Kotagede":            {-7.8200, 110.3950},
	"Kraton":              {-7.8100, 110.3600},
	"Mantrijeron":         {-7.8200, 110.3650},
	"Mergangsan":          {-7.8100, 110.3700},
	"Ngampilan":           {-7.7900, 110.3550},
	"Pakualaman":          {-7.8000, 110.3800},
	"Tegalrejo":           {-7.7900, 110.3450},
	"Umbulharjo":          {-7.8100, 110.3850},
	"Wirobrajan":          {-7.8000, 110.3550},
	"Abiansemal":          {-8.5200, 115.2200},
	"Kuta":                {-8.7230, 115.1720},
	"Kuta Selatan":        {-8.7700, 115.1600},
	"Kuta Utara":          {-8.6600, 115.1400},
	"Mengwi":              {-8.5670, 115.1700},
	"Petang":              {-8.4200, 115.2200},
	"Bangli":              {-8.4520, 115.3500},
	"Kintamani":           {-8.2500, 115.3200},
	"Susut":               {-8.4700, 115.3400},
	"Tembuku":             {-8.4300, 115.3700},
	"Banjar":              {-8.2000, 115.0100},
	"Buleleng":            {-8.1130, 115.0900},
	"Busungbiu":           {-8.2700, 115.0100},
	"Gerokgak":            {-8.1500, 114.7100},
	"Kubutambahan":        {-8.1000, 115.2100},
	"Sawan":               {-8.1500, 115.1500},
	"Seririt":             {-8.2000, 114.9100},
	"Singaraja":           {-8.1120, 115.0900},
	"Sukasada":            {-8.1600, 115.1100},
	"Tejakula":            {-8.1700, 115.2800},
	"Blahbatuh":           {-8.5750, 115.3100},
	"Gianyar":             {-8.5400, 115.3200},
	"Payangan":            {-8.4300, 115.2600},
	"Sukawati":            {-8.6000, 115.2900},
	"Tampaksiring":        {-8.4900, 115.2800},
	"Tegallalang":         {-8.4400, 115.2800},
	"Ubud":                {-8.5070, 115.2620},
	"Jembrana":            {-8.3100, 114.6600},
	"Melaya":              {-8.2500, 114.5000},
	"Mendoyo":             {-8.2500, 114.7000},
	"Negara":              {-8.3500, 114.6100},
	"Pekutatan":           {-8.3800, 114.8300},
	"Abang":               {-8.4000, 115.6000},
	"Bebandem":            {-8.4300, 115.5600},
	"Karangasem":          {-8.4500, 115.6000},
	"Kubu":                {-8.2000, 115.5500},
	"Manggis":             {-8.4900, 115.5300},
	"Rendang":             {-8.3900, 115.4600},
	"Selat":               {-8.4300, 115.4800},
	"Sidemen":             {-8.4900, 115.4400},
	"Banjarangkan":        {-8.5300, 115.3700},
	"Dawan":               {-8.5300, 115.4300},
	"Klungkung":           {-8.5300, 115.4000},
	"Nusapenida":          {-8.7300, 115.5400},
	"Semarapura":          {-8.5300, 115.4000},
	"Baturiti":            {-8.3400, 115.1300},
	"Kediri":              {-8.6300, 115.0800},
	"Kerambitan":          {-8.5300, 115.0700},
	"Marga":               {-8.4400, 115.1300},
	"Penebel":             {-8.4200, 115.0900},
	"Pupuan":              {-8.3200, 114.9800},
	"Selemadeg":           {-8.4900, 115.0200},
	"Selemadeg Barat":     {-8.4800, 114.9800},
	"Selemadeg Timur":     {-8.4800, 115.0500},
	"Tabanan":             {-8.5400, 115.1200},
	"Denpasar Barat":      {-8.6530, 115.1900},
	"Denpasar Selatan":    {-8.7000, 115.2100},
	"Denpasar Timur":      {-8.6400, 115.2400},
	"Denpasar Utara":      {-8.6200, 115.2100},
}

func SeedRegionsIfEmpty(db *gorm.DB) {
	var count int64
	db.Model(&models.Region{}).Count(&count)
	if count > 0 {
		log.Println("Regions already seeded, skipping")
		return
	}
	log.Println("Seeding regions...")

	jabar := seedRegion(db, "Jawa Barat", models.RegionProvince, nil, provinceCoords["Jawa Barat"])
	jateng := seedRegion(db, "Jawa Tengah", models.RegionProvince, nil, provinceCoords["Jawa Tengah"])
	jatim := seedRegion(db, "Jawa Timur", models.RegionProvince, nil, provinceCoords["Jawa Timur"])
	dki := seedRegion(db, "DKI Jakarta", models.RegionProvince, nil, provinceCoords["DKI Jakarta"])
	banten := seedRegion(db, "Banten", models.RegionProvince, nil, provinceCoords["Banten"])
	sumut := seedRegion(db, "Sumatera Utara", models.RegionProvince, nil, provinceCoords["Sumatera Utara"])
	_ = seedRegion(db, "Sumatera Barat", models.RegionProvince, nil, provinceCoords["Sumatera Barat"])
	_ = seedRegion(db, "Sumatera Selatan", models.RegionProvince, nil, provinceCoords["Sumatera Selatan"])
	_ = seedRegion(db, "Riau", models.RegionProvince, nil, provinceCoords["Riau"])
	_ = seedRegion(db, "Kepulauan Riau", models.RegionProvince, nil, provinceCoords["Kepulauan Riau"])
	_ = seedRegion(db, "Jambi", models.RegionProvince, nil, provinceCoords["Jambi"])
	_ = seedRegion(db, "Bengkulu", models.RegionProvince, nil, provinceCoords["Bengkulu"])
	_ = seedRegion(db, "Lampung", models.RegionProvince, nil, provinceCoords["Lampung"])
	_ = seedRegion(db, "Bangka Belitung", models.RegionProvince, nil, provinceCoords["Bangka Belitung"])
	_ = seedRegion(db, "Kalimantan Barat", models.RegionProvince, nil, provinceCoords["Kalimantan Barat"])
	_ = seedRegion(db, "Kalimantan Tengah", models.RegionProvince, nil, provinceCoords["Kalimantan Tengah"])
	_ = seedRegion(db, "Kalimantan Selatan", models.RegionProvince, nil, provinceCoords["Kalimantan Selatan"])
	_ = seedRegion(db, "Kalimantan Timur", models.RegionProvince, nil, provinceCoords["Kalimantan Timur"])
	_ = seedRegion(db, "Kalimantan Utara", models.RegionProvince, nil, provinceCoords["Kalimantan Utara"])
	_ = seedRegion(db, "Sulawesi Utara", models.RegionProvince, nil, provinceCoords["Sulawesi Utara"])
	_ = seedRegion(db, "Gorontalo", models.RegionProvince, nil, provinceCoords["Gorontalo"])
	_ = seedRegion(db, "Sulawesi Tengah", models.RegionProvince, nil, provinceCoords["Sulawesi Tengah"])
	sulsel := seedRegion(db, "Sulawesi Selatan", models.RegionProvince, nil, provinceCoords["Sulawesi Selatan"])
	_ = seedRegion(db, "Sulawesi Tenggara", models.RegionProvince, nil, provinceCoords["Sulawesi Tenggara"])
	_ = seedRegion(db, "Sulawesi Barat", models.RegionProvince, nil, provinceCoords["Sulawesi Barat"])
	bali := seedRegion(db, "Bali", models.RegionProvince, nil, provinceCoords["Bali"])
	_ = seedRegion(db, "Nusa Tenggara Barat", models.RegionProvince, nil, provinceCoords["Nusa Tenggara Barat"])
	_ = seedRegion(db, "Nusa Tenggara Timur", models.RegionProvince, nil, provinceCoords["Nusa Tenggara Timur"])
	_ = seedRegion(db, "Maluku", models.RegionProvince, nil, provinceCoords["Maluku"])
	_ = seedRegion(db, "Maluku Utara", models.RegionProvince, nil, provinceCoords["Maluku Utara"])
	_ = seedRegion(db, "Papua", models.RegionProvince, nil, provinceCoords["Papua"])
	_ = seedRegion(db, "Papua Barat", models.RegionProvince, nil, provinceCoords["Papua Barat"])
	_ = seedRegion(db, "Papua Selatan", models.RegionProvince, nil, provinceCoords["Papua Selatan"])
	_ = seedRegion(db, "Papua Tengah", models.RegionProvince, nil, provinceCoords["Papua Tengah"])
	_ = seedRegion(db, "Papua Pegunungan", models.RegionProvince, nil, provinceCoords["Papua Pegunungan"])
	_ = seedRegion(db, "Papua Barat Daya", models.RegionProvince, nil, provinceCoords["Papua Barat Daya"])
	_ = seedRegion(db, "Aceh", models.RegionProvince, nil, provinceCoords["Aceh"])
	yogya := seedRegion(db, "DI Yogyakarta", models.RegionProvince, nil, provinceCoords["DI Yogyakarta"])

	kotaBandung := seedRegion(db, "Kota Bandung", models.RegionCity, &jabar.ID, cityCoords["Kota Bandung"])
	kotaBekasi := seedRegion(db, "Kota Bekasi", models.RegionCity, &jabar.ID, cityCoords["Kota Bekasi"])
	kotaBogor := seedRegion(db, "Kota Bogor", models.RegionCity, &jabar.ID, cityCoords["Kota Bogor"])
	kotaDepok := seedRegion(db, "Kota Depok", models.RegionCity, &jabar.ID, cityCoords["Kota Depok"])
	kotaCimahi := seedRegion(db, "Kota Cimahi", models.RegionCity, &jabar.ID, cityCoords["Kota Cimahi"])
	bandungBarat := seedRegion(db, "Kabupaten Bandung Barat", models.RegionCity, &jabar.ID, cityCoords["Kabupaten Bandung Barat"])
	bandung := seedRegion(db, "Kabupaten Bandung", models.RegionCity, &jabar.ID, cityCoords["Kabupaten Bandung"])
	_ = seedRegion(db, "Kabupaten Bogor", models.RegionCity, &jabar.ID, cityCoords["Kabupaten Bogor"])
	_ = seedRegion(db, "Kabupaten Bekasi", models.RegionCity, &jabar.ID, cityCoords["Kabupaten Bekasi"])
	_ = seedRegion(db, "Kabupaten Cianjur", models.RegionCity, &jabar.ID, cityCoords["Kabupaten Cianjur"])
	_ = seedRegion(db, "Kabupaten Garut", models.RegionCity, &jabar.ID, cityCoords["Kabupaten Garut"])
	_ = seedRegion(db, "Kabupaten Tasikmalaya", models.RegionCity, &jabar.ID, cityCoords["Kabupaten Tasikmalaya"])
	_ = seedRegion(db, "Kota Tasikmalaya", models.RegionCity, &jabar.ID, cityCoords["Kota Tasikmalaya"])
	_ = seedRegion(db, "Kabupaten Sumedang", models.RegionCity, &jabar.ID, cityCoords["Kabupaten Sumedang"])
	_ = seedRegion(db, "Kabupaten Indramayu", models.RegionCity, &jabar.ID, cityCoords["Kabupaten Indramayu"])
	_ = seedRegion(db, "Kabupaten Cirebon", models.RegionCity, &jabar.ID, cityCoords["Kabupaten Cirebon"])
	_ = seedRegion(db, "Kota Cirebon", models.RegionCity, &jabar.ID, cityCoords["Kota Cirebon"])
	_ = seedRegion(db, "Kota Sukabumi", models.RegionCity, &jabar.ID, cityCoords["Kota Sukabumi"])
	_ = seedRegion(db, "Kabupaten Sukabumi", models.RegionCity, &jabar.ID, cityCoords["Kabupaten Sukabumi"])
	_ = seedRegion(db, "Kabupaten Kuningan", models.RegionCity, &jabar.ID, cityCoords["Kabupaten Kuningan"])
	_ = seedRegion(db, "Kabupaten Majalengka", models.RegionCity, &jabar.ID, cityCoords["Kabupaten Majalengka"])
	_ = seedRegion(db, "Kabupaten Karawang", models.RegionCity, &jabar.ID, cityCoords["Kabupaten Karawang"])
	_ = seedRegion(db, "Kabupaten Subang", models.RegionCity, &jabar.ID, cityCoords["Kabupaten Subang"])
	_ = seedRegion(db, "Kabupaten Purwakarta", models.RegionCity, &jabar.ID, cityCoords["Kabupaten Purwakarta"])
	_ = seedRegion(db, "Kota Banjar", models.RegionCity, &jabar.ID, cityCoords["Kota Banjar"])
	_ = seedRegion(db, "Kabupaten Pangandaran", models.RegionCity, &jabar.ID, cityCoords["Kabupaten Pangandaran"])

	jakpus := seedRegion(db, "Jakarta Pusat", models.RegionCity, &dki.ID, cityCoords["Jakarta Pusat"])
	jakut := seedRegion(db, "Jakarta Utara", models.RegionCity, &dki.ID, cityCoords["Jakarta Utara"])
	jakbar := seedRegion(db, "Jakarta Barat", models.RegionCity, &dki.ID, cityCoords["Jakarta Barat"])
	jaksid := seedRegion(db, "Jakarta Selatan", models.RegionCity, &dki.ID, cityCoords["Jakarta Selatan"])
	jaktim := seedRegion(db, "Jakarta Timur", models.RegionCity, &dki.ID, cityCoords["Jakarta Timur"])
	_ = seedRegion(db, "Kepulauan Seribu", models.RegionCity, &dki.ID, cityCoords["Kepulauan Seribu"])

	_ = seedRegion(db, "Kabupaten Tangerang", models.RegionCity, &banten.ID, cityCoords["Kabupaten Tangerang"])
	kotaTangerang := seedRegion(db, "Kota Tangerang", models.RegionCity, &banten.ID, cityCoords["Kota Tangerang"])
	kotaTangsel := seedRegion(db, "Kota Tangerang Selatan", models.RegionCity, &banten.ID, cityCoords["Kota Tangerang Selatan"])
	_ = seedRegion(db, "Kota Cilegon", models.RegionCity, &banten.ID, cityCoords["Kota Cilegon"])
	_ = seedRegion(db, "Kabupaten Serang", models.RegionCity, &banten.ID, cityCoords["Kabupaten Serang"])
	_ = seedRegion(db, "Kota Serang", models.RegionCity, &banten.ID, cityCoords["Kota Serang"])
	_ = seedRegion(db, "Kabupaten Lebak", models.RegionCity, &banten.ID, cityCoords["Kabupaten Lebak"])
	_ = seedRegion(db, "Kabupaten Pandeglang", models.RegionCity, &banten.ID, cityCoords["Kabupaten Pandeglang"])

	semarang := seedRegion(db, "Kota Semarang", models.RegionCity, &jateng.ID, cityCoords["Kota Semarang"])
	_ = seedRegion(db, "Kota Surakarta", models.RegionCity, &jateng.ID, cityCoords["Kota Surakarta"])
	_ = seedRegion(db, "Kota Magelang", models.RegionCity, &jateng.ID, cityCoords["Kota Magelang"])
	_ = seedRegion(db, "Kota Pekalongan", models.RegionCity, &jateng.ID, cityCoords["Kota Pekalongan"])
	_ = seedRegion(db, "Kota Tegal", models.RegionCity, &jateng.ID, cityCoords["Kota Tegal"])

	kotaYogya := seedRegion(db, "Kota Yogyakarta", models.RegionCity, &yogya.ID, cityCoords["Kota Yogyakarta"])
	_ = seedRegion(db, "Kabupaten Sleman", models.RegionCity, &yogya.ID, cityCoords["Kabupaten Sleman"])
	_ = seedRegion(db, "Kabupaten Bantul", models.RegionCity, &yogya.ID, cityCoords["Kabupaten Bantul"])
	_ = seedRegion(db, "Kabupaten Gunung Kidul", models.RegionCity, &yogya.ID, cityCoords["Kabupaten Gunung Kidul"])
	_ = seedRegion(db, "Kabupaten Kulon Progo", models.RegionCity, &yogya.ID, cityCoords["Kabupaten Kulon Progo"])

	surabaya := seedRegion(db, "Kota Surabaya", models.RegionCity, &jatim.ID, cityCoords["Kota Surabaya"])
	_ = seedRegion(db, "Kota Malang", models.RegionCity, &jatim.ID, cityCoords["Kota Malang"])

	_ = seedRegion(db, "Kota Medan", models.RegionCity, &sumut.ID, cityCoords["Kota Medan"])

	_ = seedRegion(db, "Kota Makassar", models.RegionCity, &sulsel.ID, cityCoords["Kota Makassar"])

	badung := seedRegion(db, "Kabupaten Badung", models.RegionCity, &bali.ID, cityCoords["Kabupaten Badung"])
	bangli := seedRegion(db, "Kabupaten Bangli", models.RegionCity, &bali.ID, cityCoords["Kabupaten Bangli"])
	buleleng := seedRegion(db, "Kabupaten Buleleng", models.RegionCity, &bali.ID, cityCoords["Kabupaten Buleleng"])
	gianyar := seedRegion(db, "Kabupaten Gianyar", models.RegionCity, &bali.ID, cityCoords["Kabupaten Gianyar"])
	jembrana := seedRegion(db, "Kabupaten Jembrana", models.RegionCity, &bali.ID, cityCoords["Kabupaten Jembrana"])
	karangasem := seedRegion(db, "Kabupaten Karangasem", models.RegionCity, &bali.ID, cityCoords["Kabupaten Karangasem"])
	klungkung := seedRegion(db, "Kabupaten Klungkung", models.RegionCity, &bali.ID, cityCoords["Kabupaten Klungkung"])
	tabanan := seedRegion(db, "Kabupaten Tabanan", models.RegionCity, &bali.ID, cityCoords["Kabupaten Tabanan"])
	kotaDenpasar := seedRegion(db, "Kota Denpasar", models.RegionCity, &bali.ID, cityCoords["Kota Denpasar"])

	seedDistricts(db, kotaBandung, []string{
		"Andir", "Antapani", "Arcamanik", "Astanaanyar", "Babakan Ciparay",
		"Bandung Kidul", "Bandung Kulon", "Bandung Wetan", "Batununggal",
		"Bojongloa Kaler", "Bojongloa Kidul", "Buahbatu", "Cibeunying Kaler",
		"Cibeunying Kidul", "Cibiru", "Cicadas", "Cicendo", "Cidadap", "Cinambo",
		"Coblong", "Gedebage", "Kiaracondong", "Lengkong", "Mandala Jati",
		"Panyileukan", "Rancasari", "Regol", "Sukajadi", "Sukasari",
		"Sumur Bandung", "Ujung Berung",
	})

	seedDistricts(db, bandung, []string{
		"Arjasari", "Baleendah", "Banjaran", "Bojongsoang", "Cangkuang",
		"Cicalengka", "Cikancung", "Cilengkrang", "Cileunyi", "Cimaung",
		"Cimenyan", "Ciparay", "Ciwidey", "Dayeuhkolot", "Ibun",
		"Katapang", "Kertasari", "Kutawaringin", "Majalaya", "Margaasih",
		"Margahayu", "Nagreg", "Pacet", "Pameungpeuk", "Pasirjambu",
		"Paseh", "Pangalengan", "Rancabali", "Soreang", "Solokan Jeruk",
	})

	seedDistricts(db, bandungBarat, []string{
		"Batujajar", "Cihampelas", "Cikalongwetan", "Cililin", "Cipatat",
		"Cipeundeuy", "Cipongkor", "Cisarua", "Gununghalu", "Lembang",
		"Ngamprah", "Padalarang", "Parongpong", "Rongga", "Saguling",
		"Sindangkerta",
	})

	seedDistricts(db, kotaCimahi, []string{
		"Cimahi Selatan", "Cimahi Tengah", "Cimahi Utara",
	})

	seedDistricts(db, kotaBekasi, []string{
		"Bantar Gebang", "Bekasi Barat", "Bekasi Selatan", "Bekasi Timur",
		"Bekasi Utara", "Jatiasih", "Jatisampurna", "Medan Satria",
		"Mustika Jaya", "Pondok Gede", "Pondok Melati", "Rawalumbu",
	})

	seedDistricts(db, kotaBogor, []string{
		"Bogor Barat", "Bogor Selatan", "Bogor Tengah", "Bogor Timur", "Bogor Utara",
		"Tanah Sareal",
	})

	seedDistricts(db, jaksid, []string{
		"Cilandak", "Jagakarsa", "Kebayoran Baru", "Kebayoran Lama",
		"Mampang Prapatan", "Pancoran", "Pasar Minggu", "Pesanggrahan",
		"Setia Budi", "Tebet",
	})

	seedDistricts(db, jaktim, []string{
		"Cakung", "Cipayung", "Ciracas", "Duren Sawit", "Jatinegara",
		"Kramat Jati", "Makasar", "Matraman", "Pasar Rebo", "Pulo Gadung",
	})

	seedDistricts(db, jakpus, []string{
		"Cempaka Putih", "Gambir", "Johar Baru", "Kemayoran", "Menteng",
		"Senen", "Tanah Abang",
	})

	seedDistricts(db, jakbar, []string{
		"Cengkareng", "Grogol Petamburan", "Kalideres", "Kebon Jeruk",
		"Kembangan", "Palmerah", "Taman Sari", "Tambora",
	})

	seedDistricts(db, jakut, []string{
		"Cilincing", "Koja", "Kelapa Gading", "Pademangan", "Penjaringan", "Tanjung Priok",
	})

	seedDistricts(db, kotaTangerang, []string{
		"Batuceper", "Benda", "Cibodas", "Ciledug", "Cipondoh",
		"Jatiuwung", "Karang Tengah", "Karawaci", "Larangan", "Neglasari",
		"Periuk", "Pinang", "Tangerang",
	})

	seedDistricts(db, kotaTangsel, []string{
		"Ciputat", "Ciputat Timur", "Pamulang", "Pondok Aren",
		"Serpong", "Serpong Utara", "Setu",
	})

	seedDistricts(db, kotaDepok, []string{
		"Beji", "Bojongsari", "Cilodong", "Cimanggis", "Cinere",
		"Cipayung", "Limo", "Pancoran Mas", "Sawangan", "Sukmajaya",
		"Tapos",
	})

	seedDistricts(db, semarang, []string{
		"Banyumanik", "Candisari", "Gajahmungkur", "Gayamsari", "Genuk",
		"Gunungpati", "Mijen", "Ngaliyan", "Pedurungan", "Semarang Barat",
		"Semarang Selatan", "Semarang Tengah", "Semarang Timur", "Semarang Utara",
		"Tembalang", "Tugu",
	})

	seedDistricts(db, surabaya, []string{
		"Asemrowo", "Benowo", "Bubutan", "Bulak", "Dukuh Pakis", "Gayungan",
		"Genteng", "Gubeng", "Gunung Anyar", "Jambangan", "Karang Pilang",
		"Kenjeran", "Krembangan", "Lakarsantri", "Mulyorejo", "Pabean Cantian",
		"Pakal", "Rungkut", "Sambikerep", "Sawahan", "Semampir", "Simokerto",
		"Sukolilo", "Sukomanunggal", "Tambaksari", "Tandes", "Tegalsari",
		"Tenggilis Mejoyo", "Wiyung", "Wonocolo", "Wonokromo",
	})

	seedDistricts(db, kotaYogya, []string{
		"Danurejan", "Gedongtengen", "Gondokusuman", "Gondomanan",
		"Jetis", "Kotagede", "Kraton", "Mantrijeron", "Mergangsan",
		"Ngampilan", "Pakualaman", "Tegalrejo", "Umbulharjo", "Wirobrajan",
	})

	seedDistricts(db, badung, []string{
		"Abiansemal", "Kuta", "Kuta Selatan", "Kuta Utara", "Mengwi", "Petang",
	})
	seedDistricts(db, bangli, []string{
		"Bangli", "Kintamani", "Susut", "Tembuku",
	})
	seedDistricts(db, buleleng, []string{
		"Banjar", "Buleleng", "Busungbiu", "Gerokgak", "Kubutambahan",
		"Sawan", "Seririt", "Singaraja", "Sukasada", "Tejakula",
	})
	seedDistricts(db, gianyar, []string{
		"Blahbatuh", "Gianyar", "Payangan", "Sukawati", "Tampaksiring",
		"Tegallalang", "Ubud",
	})
	seedDistricts(db, jembrana, []string{
		"Jembrana", "Melaya", "Mendoyo", "Negara", "Pekutatan",
	})
	seedDistricts(db, karangasem, []string{
		"Abang", "Bebandem", "Karangasem", "Kubu", "Manggis",
		"Rendang", "Selat", "Sidemen",
	})
	seedDistricts(db, klungkung, []string{
		"Banjarangkan", "Dawan", "Klungkung", "Nusapenida", "Semarapura",
	})
	seedDistricts(db, tabanan, []string{
		"Baturiti", "Kediri", "Kerambitan", "Marga", "Penebel",
		"Pupuan", "Selemadeg", "Selemadeg Barat", "Selemadeg Timur", "Tabanan",
	})
	seedDistricts(db, kotaDenpasar, []string{
		"Denpasar Barat", "Denpasar Selatan", "Denpasar Timur", "Denpasar Utara",
	})

	log.Println("Regions seeded successfully")
}

func seedRegion(db *gorm.DB, name string, regionType models.RegionType, parentID *uint, coord regionCoord) *models.Region {
	region := &models.Region{}
	db.Where(map[string]interface{}{
		"name":      name,
		"type":      regionType,
		"parent_id": parentID,
	}).Assign(models.Region{
		Name:      name,
		Type:      regionType,
		ParentID:  parentID,
		Latitude:  &coord.Lat,
		Longitude: &coord.Lng,
	}).FirstOrCreate(region)
	return region
}

func seedDistricts(db *gorm.DB, city *models.Region, districts []string) {
	for _, name := range districts {
		var lat, lng *float64
		compoundKey := city.Name + "|" + name
		if c, ok := districtCoords[compoundKey]; ok {
			lat = &c.Lat
			lng = &c.Lng
		} else if c, ok := districtCoords[name]; ok {
			lat = &c.Lat
			lng = &c.Lng
		}
		district := &models.Region{}
		db.Where(map[string]interface{}{
			"name":      name,
			"type":      models.RegionDistrict,
			"parent_id": city.ID,
		}).Assign(models.Region{
			Name:      name,
			Type:      models.RegionDistrict,
			ParentID:  &city.ID,
			Latitude:  lat,
			Longitude: lng,
		}).FirstOrCreate(district)
	}
}
