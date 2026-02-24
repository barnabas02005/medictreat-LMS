-- phpMyAdmin SQL Dump
-- version 5.2.0
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Feb 13, 2026 at 01:43 PM
-- Server version: 10.4.27-MariaDB
-- PHP Version: 8.1.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `medictreat_patient`
--

-- --------------------------------------------------------

--
-- Table structure for table `patient_list`
--

CREATE TABLE `patient_list` (
  `id` int(11) NOT NULL,
  `patient_id` varchar(255) NOT NULL,
  `fullname` varchar(255) NOT NULL,
  `gender` int(11) NOT NULL,
  `age` varchar(120) NOT NULL,
  `mobilenumber` varchar(330) NOT NULL,
  `gradient_color` varchar(400) NOT NULL,
  `status` int(11) NOT NULL,
  `date_added` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `patient_list`
--

INSERT INTO `patient_list` (`id`, `patient_id`, `fullname`, `gender`, `age`, `mobilenumber`, `gradient_color`, `status`, `date_added`) VALUES
(1, '633R31V7U', 'Lovet James', 1, '34', '09048474844', '', 1, '2025-03-05 17:02:29'),
(2, '83SL735Q5', 'Margret Funke', 1, '12', '09098837738', '', 1, '2025-03-05 17:32:07'),
(3, '771E61ZF7', 'Lola Gabriel', 0, '34', '09058585854', '', 1, '2025-03-06 14:28:44'),
(4, '66X3023QA', 'David Ruth', 1, '34', '09083983833', '', 1, '2025-03-06 14:39:16'),
(5, 'FIL555622', 'ff', 0, '33', '33333333333', '', 1, '2025-03-07 09:47:30'),
(6, '8BL59605W', 'Victoria Seun', 1, '23', '08078854921', '', 1, '2025-03-19 21:29:19'),
(8, '8BL29605W', 'Femi Kola', 1, '23', '08078854922', '', 1, '2025-03-19 21:29:19'),
(9, '6056C11EM', 'Bola Ruth', 1, '14', '09088494947', '', 1, '2025-04-03 14:32:59'),
(10, 'M83266TA5', 'Kola Ola', 0, '23', '09099988833', '', 1, '2025-04-03 14:50:20'),
(11, 'V959X802F', 'Mike Holland', 0, '23', '07033838383', '', 1, '2025-04-03 14:51:56'),
(12, '0E69E87S9', 'Mike Roland', 0, '14', '09088837384', '', 1, '2025-04-03 17:18:17'),
(13, '5I78T252U', 'Kola Dunke', 0, '45', '09088839837', '', 1, '2025-04-03 17:21:47'),
(14, '09457LS1Q', 'Joseph Phillip', 0, '14', '09099383932', '', 1, '2025-04-03 17:29:25'),
(15, '818UT9F78', 'James Goodluck', 0, '34', '08083378388', '', 1, '2025-04-03 18:01:45'),
(16, 'D38U777E8', 'Mike Charles', 0, '24', '08055523252', '', 1, '2025-04-04 13:10:41'),
(17, '7RW8403F0', 'James Madison', 0, '20', '09099938393', '', 1, '2025-04-04 23:06:27'),
(18, 'L6C11818T', 'Luke Djong', 0, '12', '09099383982', '', 1, '2025-04-04 23:21:14'),
(19, '546W0Z62G', 'Mary Drake', 1, '23', '03393093039', '', 1, '2025-04-04 23:23:04'),
(20, 'D2G137R48', 'Hope David', 1, '34', '08076353627', '', 1, '2025-04-04 23:41:21'),
(21, '2RX73631O', 'Ruth Favour', 1, '13', '08038393839', '', 1, '2025-04-04 23:45:12'),
(22, 'OC325683X', 'ff', 0, '4', '43343434342', '', 1, '2025-04-05 00:00:53'),
(23, '3WS15G983', 'Michael Kola', 0, '23', '09099399390', '', 1, '2025-04-06 13:36:12'),
(24, '9S2U9D388', 'David Bankole', 0, '24', '08048948984', '', 1, '2025-04-06 13:39:48'),
(25, 'F419659JL', 'Ope Kunle', 0, '23', '09094994890', 'linear-gradient(97deg, #3BFE21, #6600A4)', 1, '2025-04-06 14:06:40'),
(26, '0V47O58V4', 'John Doe', 0, '45', '09000595880', 'linear-gradient(293deg, #827DAF, #A5E4D9)', 1, '2025-04-06 14:21:59'),
(27, '219XRR544', 'David Ruth', 1, '24', '09088839838', 'linear-gradient(24deg, #E78752, #046C6C)', 1, '2025-04-07 19:43:34'),
(28, 'PT8F05837', 'Paul Flick', 0, '30', '09099389389', 'linear-gradient(162deg, #5C4779, #9387E0)', 1, '2025-04-08 11:18:58'),
(29, 'E9096K1O7', 'James Gosling', 0, '34', '99938938888', '', 1, '2025-04-08 14:32:03'),
(30, 'EC100G769', 'Daniel Yemisi', 1, '34', '44444444444', '', 1, '2025-04-08 14:33:44'),
(31, 'K11JT9740', 'Peter John', 0, '43', '09009499490', 'linear-gradient(126deg, #FB71AD, #EC45C4)', 1, '2025-04-09 01:52:13'),
(32, '1V998V85V', 'Franklin James', 0, '24', '09080808908', 'linear-gradient(60deg, #1E3E7F, #8D201D)', 1, '2025-04-09 01:55:04'),
(33, '846J31A3T', 'Love Johnson', 1, '35', '08089488490', 'linear-gradient(19deg, #519A5E, #2FEE4A)', 1, '2025-04-09 01:56:37'),
(34, '2U743Z3I0', 'Gabriel Samuel', 0, '34', '08087488847', 'linear-gradient(112deg, #4BF063, #E9195F)', 1, '2025-04-10 17:09:50'),
(35, 'J562MJ983', 'Peter Lewis', 0, '43', '09094004900', 'linear-gradient(103deg, #E0827F, #1610CD)', 1, '2025-04-10 17:37:40'),
(36, '6SZ42X733', 'Hen Clerk', 1, '43', '09004994004', 'linear-gradient(322deg, #25DE25, #099CEA)', 1, '2025-04-10 17:39:35'),
(37, '8D74P826V', 'Shen Ruth', 1, '53', '08088847784', 'linear-gradient(314deg, #01ED6D, #A70E7D)', 1, '2025-04-10 17:41:43'),
(38, '1850F9Z6R', 'Love Debo', 1, '54', '09090488448', 'linear-gradient(115deg, #38B39F, #BD59E8)', 1, '2025-04-11 11:46:18'),
(39, 'T168VS644', 'Sameul Kings', 0, '53', '09008488498', 'linear-gradient(346deg, #56A049, #44281D)', 1, '2025-04-11 13:09:05'),
(40, '478R79WY6', 'Lanre Philips', 0, '23', '08080484084', 'linear-gradient(138deg, #AB3308, #C70F17)', 1, '2025-04-11 22:56:15'),
(41, '455615QWF', 'Michael Flips', 0, '12', '08007888572', 'linear-gradient(125deg, #A722D3, #17A418)', 1, '2025-04-13 01:09:05'),
(42, '57Q89U13F', 'Cheng leo', 0, '36', '08077556322', 'linear-gradient(28deg, #FA45D3, #663907)', 1, '2025-04-13 01:16:15'),
(43, '50ST6K236', 'Kate Rooney', 1, '24', '08055523556', '', 1, '2025-04-13 01:18:26'),
(44, 'ST834637G', 'Ade Roland', 0, '0', '09099940940', 'linear-gradient(235deg, #C60DCB, #0CBB1D)', 1, '2025-04-18 10:02:47'),
(45, '822IJ49M2', 'Beauty Godliness', 1, '0', '09000988398', 'linear-gradient(97deg, #606EB5, #E10146)', 1, '2025-04-20 03:13:39'),
(46, 'E4767RK83', 'Jeane Ruth', 1, '0', '08099849999', 'linear-gradient(99deg, #6EFA5E, #09502E)', 1, '2025-04-20 03:15:06'),
(47, 'K6G45161F', 'Gloria Davis', 1, '0', '09088849948', 'linear-gradient(207deg, #5de645, #4a45e6)', 1, '2025-04-20 13:27:51'),
(48, '267L401WH', 'Pelumi Ezekiel', 0, '34', '09088488489', 'linear-gradient(253deg, #7d45e6, #45e670)', 1, '2025-04-20 13:32:54'),
(49, '2M17443JY', 'Irene Ugo', 1, '43', '07076664667', 'radial-gradient(circle at center, #24daf2, #cc24f2)', 1, '2025-04-20 13:38:09'),
(50, '2V36Y4W26', 'Paul Rachael', 1, '14', '08009948848', 'radial-gradient(circle at center, #24f2bb, #c924f2)', 1, '2025-04-20 13:40:14'),
(51, '06A756S9V', 'Daniel Vini', 0, '54', '09084884848', 'repeating-linear-gradient(45deg, #f2eb24, #f2eb24 10px, #24a0f2 10px, #24a0f2 20px)', 1, '2025-04-20 13:43:04'),
(52, '7T93H20Y1', 'Love Titiola', 1, '12', '08084884888', 'repeating-linear-gradient(45deg, #9cf224, #9cf224 10px, #24c2f2 10px, #24c2f2 20px)', 1, '2025-04-20 13:46:30'),
(53, '58M8B245O', 'Mike Deola', 0, '64', '09088859859', 'conic-gradient(from 284deg at center, #24c2f2, #f224ae, #24c2f2)', 1, '2025-04-20 13:47:39'),
(54, '80045KI6F', 'Enoch Peters', 0, '24', '08077887467', 'linear-gradient(123deg, #f368e0, #ff9f43, #54a0ff)', 1, '2025-04-20 13:50:49'),
(55, '2H85SY988', 'Blossom Victory', 1, '43', '08088847748', 'repeating-linear-gradient(45deg, #5f27cd, #5f27cd 15px, #ff9ff3 15px, #ff9ff3 30px)', 1, '2025-04-20 16:54:07'),
(56, '8602CL68F', 'Lilian George', 1, '23', '09099399380', 'radial-gradient(circle at center, #f368e0, #ff9f43, #54a0ff)', 1, '2025-04-21 02:09:50'),
(57, '63CPQ8671', 'Lola James', 0, '53', '09099948904', 'linear-gradient(83deg, #222f3e, #feca57, #ff6b6b)', 1, '2025-04-21 02:17:08'),
(58, '392YDB238', 'Benjamin James', 0, '32', '09088837389', 'linear-gradient(291deg, #00d2d3, #ee5253)', 1, '2025-04-21 15:18:51'),
(59, '8Z53G980C', 'Mike Rode', 0, '0', '09088895895', 'radial-gradient(circle at center, #00d2d3, #ee5253)', 1, '2025-04-22 14:03:04'),
(60, '56GV769K7', 'Oland Enoch', 0, 'Adult', '09088888938', 'linear-gradient(94deg, #00d2d3, #ee5253)', 1, '2025-04-22 14:06:47'),
(61, '7N6C6356E', 'Kate Loon', 1, 'Adult', '07088838886', 'linear-gradient(171deg, #ab0c3e, #9dcc4b, #2185b8)', 1, '2025-04-22 14:12:33'),
(62, 'H22D36T83', 'Yaun Cheng', 0, 'Child', '09099938831', 'linear-gradient(315deg, #178385, #8f1f8d, #e2e619)', 1, '2025-04-22 14:18:22'),
(63, '9L466I6G0', 'Jonre Levitt', 1, 'Adult', '09088849822', 'linear-gradient(189deg, #213eb0, #206f91)', 1, '2025-04-22 14:19:49'),
(64, '2YK035H94', 'Daniel Ront', 0, 'Adult', '09000009987', 'linear-gradient(215deg, #918717, #22628f 37%, #7b1585 35%, #b5a600)', 1, '2025-04-22 15:10:10'),
(65, '8FH36D375', 'Paul Lekan', 0, 'Adult', '09088484848', 'linear-gradient(16deg, #0a30ab, #c0e007, #852303)', 1, '2025-04-22 20:35:49'),
(66, '271M2TF46', 'Erlod Gabriel', 1, 'Child', '09088847448', 'linear-gradient(9deg, #6122d6, #c94c08)', 1, '2025-04-23 10:12:17'),
(67, '3673H9L1O', 'Edward Rond', 0, 'Adult', '', 'linear-gradient(108deg, #731c03, #694106, #220785)', 1, '2025-04-23 10:39:11'),
(68, '0O28V5R96', 'Peter Long', 0, 'Adult', '', 'linear-gradient(142deg, #1b5d66, #12704c 45%, #5d6615 80%, #28aebf)', 1, '2025-04-23 10:44:09'),
(69, '02PM4G078', 'Lavender Guripa', 0, 'Adult', '', 'linear-gradient(146deg, #08735f, #a221bf, #a62d43)', 1, '2025-04-23 10:48:07'),
(70, '83J8N8G01', 'Seun Ramble', 0, 'Adult', '', 'linear-gradient(297deg, #2761a8, #d47f17)', 1, '2025-04-23 10:48:54'),
(71, 'P955N29P9', 'Mary Light', 1, 'Child', '09048484724', 'linear-gradient(285deg, #6b2f13, #12597a 72%, #857b20)', 1, '2025-04-24 15:10:33'),
(72, 'V7131ZH78', 'Nana Ekong', 0, 'Child', '', 'linear-gradient(221deg, #20a13c, #23029e, #670e73)', 1, '2025-04-26 02:50:57'),
(73, 'D6X64293S', 'fdfv', 0, 'Child', '', 'linear-gradient(289deg, #4e0073, #37cc64 41%, #099468 35%, #4da127)', 1, '2025-04-26 21:55:07'),
(74, '4852U6Q8D', 'Franklin Smooth', 0, 'Adult', '08077884746', 'linear-gradient(103deg, #752015, #1f822b, #996909)', 1, '2025-04-27 21:58:45'),
(75, '4Q8QO2264', 'Paul Guripa', 0, '23', '09088889980', '', 1, '2025-04-27 22:43:21'),
(76, '76001LCW7', 'Tolu john', 0, 'Adult', '', 'linear-gradient(291deg, #bd9f35, #85381c)', 1, '2025-04-28 18:56:37'),
(77, 'IEK397108', 'c', 0, 'Adult', '', 'linear-gradient(149deg, #6c0b96, #e3af36, #4e15d4, #7e27a3)', 1, '2025-11-11 01:58:29'),
(78, '8523LM01F', 'ff', 0, 'Adult', '', 'linear-gradient(276deg, #33d688, #401469, #ab2c6a)', 1, '2026-02-13 00:00:36');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `patient_list`
--
ALTER TABLE `patient_list`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `patient_list`
--
ALTER TABLE `patient_list`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=79;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
