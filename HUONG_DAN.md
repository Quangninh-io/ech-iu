# Hướng dẫn

1 check folder ui có phần giao diện và phần apk pattern có phần apk tôi muốn làm theo sau đó làm app theo nó
nếu không có apk thì thôi làm theo phần ui thôi, sau đó tôi sẽ mô tả dần dần

2 Thực hiện đổi package name và thay đổi logo của app (logo hiện tại đang đặt mặc định, logo mới là logo của mục ui đó, chú ý thay cả logo ở màn hình chính của điện thoại), trước khi thay đổi package name cứ đổi theo ý bạn không cần hỏi tôi đâu

3 Nếu app có thanh toán Product ID sẽ là niio_*_monthly hoặc niio_*_annualy (vd tên package name là com.ninhkeyio.apptest thì tên key thanh toán sẽ là niio_apptest_monthly), có thể sẽ chỉ gó gói tháng hoặc cả gói tháng và năm hoặc không có cả hai gói, hãy hỏi tôi trước đoạn này tôi muốn có những gói nào,nếu gói năm thì gói này sẽ có free 3 ngày, chú ý app viết nếu có chức năng nào cần mua premium mới cho dùng, thì luôn có option xem quảng cáo được dùng

4 Quảng cáo sẽ bao gồm banner, native advacne, intersial, open app, có thể có rewarded hoặc không, hãy yêu câù tôi cung cấp id app quảng cáo cho android và ios và cả id cho từng loại quảng cáo theo loại hệ điều hành

5 viết policy.html và support.html với email cho phần support là ninhdevelop.io@gmail.com ghi vào mục /Users/ninh/Documents/mkeyio/policy/privacy-policy/tên app/ sau đó đẩy lên git nó sẽ link có dạng (ví dụng tên app là manhwa_translation thì đường dẫn sẽ là https://quangninh-io.github.io/privacy-policy/manhwa_translation/policy.html và https://quangninh-io.github.io/privacy-policy/manhwa_translation/support.html ), phần term and use dùng https://www.apple.com/legal/internet-services/itunes/dev/stdeula/, sau khi push code xong sẽ mất một lúc chờ link nó mới pulic

6 sau đó hãy yêu cầu tôi cắm máy thật ios và android và tự hiện test toàn bộ chức năng của app cho tôi, sau khi hoàn thành thì báo tôi

7 xuất logo app vào mục docs/image/logo (512 px x 512 px)
8 mở máy ảo cap màn hình cho ios (2556 × 1179px) lưu vào mục docs/image/ios/iphone  và ipad(2732 × 2048px) docs/image/ios/ipad
9 Copy ảnh chụp của iphone và lưu vào mục mục docs/image/android/capture
10 làm banner cho app với kích thước (5244 × 2950px) lưu tại mục docs/image/ios/banner và kích thước (1.024 px x 500 px) lưu vào docs/image/android/banner

11 sau đó commit và đẩy code lên cho tôi

12 (lưu ý từ đây cứ mỗi khi xong một bước sẽ hỏi tôi có muốn làm bước tiếp theo không) với android thì build luôn để tôi đẩy lên chợ, hãy tự sinh ra key nếu key không có sẵn, sau đó lưu key vào /Users/ninh/Documents/mkeyio/keystore/tên app cho tôi để tôi lưu trữ, khi build andoroid build xong thì nhớ đánh ver của bản build cho tôi
13 với ios thì mở xcode để tôi tự đẩy
14 Sau đó viết tài liệu hướng dẫn up chợ cho Android dang android.md lưu vào thư mục docs/upload
14.1 Chính sách quyền riêng tư ( đưa link policy git tôi đã đưa cho bạn cho tôi)
14.2 An toàn dữ liệu (ghi tôi option nào được chọn, vẽ thành dạng bảng)
Chú thích: mỗi option nó sẽ có dạng 
Dữ liệu này được thu thập, chia sẻ hay cả hai?
Hãy chọn mọi câu trả lời phù hợp. Có một số hoạt động thu thập và chia sẻ dữ liệu được xem là ngoại lệ. Xem các định nghĩa và trường hợp ngoại lệ
Có thu thập
Dữ liệu này được truyền ra khỏi thiết bị của người dùng, đến cho bạn (nhà phát triển) hoặc một bên thứ ba. Trong đó bao gồm dữ liệu được xử lý nhất thời hoặc dữ liệu được lưu trữ lâu hơn.
Có chia sẻ
Dữ liệu này được chuyển đến một bên thứ ba nằm bên trong hoặc bên ngoài thiết bị của người dùng.
Có phải dữ liệu này được xử lý nhất thời không?
Xử lý dữ liệu "tạm thời" là việc truy cập và sử dụng dữ liệu khi dữ liệu đó chỉ được lưu trữ trong bộ nhớ và lưu giữ trong thời gian không lâu hơn mức cần thiết để phục vụ một yêu cầu cụ thể theo thời gian thực.
Bạn vẫn phải công bố thông tin về dữ liệu được thu thập theo hình thức này, nhưng người dùng sẽ không thấy thông tin đó trong trang thông tin của bạn trên Cửa hàng Play. Tìm hiểu thêm

Có, dữ liệu được thu thập này được xử lý nhất thời

Không, dữ liệu được thu thập này không được xử lý nhất thời
Dữ liệu này là cần thiết đối với hoạt động của ứng dụng hay người dùng có thể chọn cho phép hoặc không cho phép thu thập dữ liệu này? Tìm hiểu thêm

Bắt buộc phải thu thập dữ liệu này (người dùng không thể tắt hoạt động thu thập dữ liệu này)

Người dùng có thể chọn cho phép hoặc không cho phép thu thập dữ liệu này
Việc thu thập dữ liệu sẽ được thể hiện là không bắt buộc trong trang thông tin của bạn trên Cửa hàng Play
Tại sao ứng dụng lại thu thập dữ liệu này? Hãy chọn mọi câu trả lời phù hợp. Tìm hiểu thêm và xem ví dụ

Chức năng của ứng dụng
Phục vụ cho các tính năng trong ứng dụng của bạn. Ví dụ: để bật chức năng của ứng dụng hoặc xác thực người dùng. Tìm hiểu thêm

Phân tích
Phục vụ cho việc thu thập dữ liệu về cách người dùng sử dụng ứng dụng hoặc về hiệu suất của ứng dụng. Ví dụ: xem số người dùng đang sử dụng một tính năng cụ thể, theo dõi tình trạng hoạt động của ứng dụng, chẩn đoán và khắc phục lỗi/sự cố hoặc cải thiện hiệu suất về sau. Tìm hiểu thêm

Thông tin liên lạc của nhà phát triển
Dùng để gửi tin tức hoặc thông báo về bạn hoặc ứng dụng của bạn. Ví dụ: gửi một thông báo đẩy để thông báo cho người dùng về một bản cập nhật bảo mật quan trọng hoặc thông báo cho người dùng về tính năng mới trong ứng dụng của bạn. Tìm hiểu thêm

Quảng cáo hoặc tiếp thị
Dùng để hiển thị hoặc nhắm mục tiêu quảng cáo/thông tin tiếp thị hoặc đo lường hiệu suất của quảng cáo. Ví dụ: hiện quảng cáo trong ứng dụng, gửi thông báo đẩy để quảng bá sản phẩm/dịch vụ khác, hoặc chia sẻ dữ liệu với đối tác quảng cáo. Tìm hiểu thêm

Chống lừa đảo, bảo mật và tuân thủ quy định
Dùng để phòng chống gian lận, đảm bảo tính bảo mật và tuân thủ pháp luật. Ví dụ: theo dõi những lần đăng nhập không thành công để phát hiện hoạt động có khả năng là gian lận. Tìm hiểu thêm

Cá nhân hóa
Dùng để điều chỉnh ứng dụng của bạn cho phù hợp với người dùng, chẳng hạn như cung cấp nội dung đề xuất hoặc gợi ý. Ví dụ: gợi ý danh sách phát theo thói quen nghe của người dùng hoặc cung cấp tin tức địa phương dựa trên vị trí của người dùng. Tìm hiểu thêm

Quản lý tài khoản
Dùng để thiết lập hoặc quản lý tài khoản người dùng Ví dụ: cho phép người dùng tạo tài khoản; thêm thông tin vào tài khoản bạn cung cấp để sử dụng trên các dịch vụ của bạn; đăng nhập vào ứng dụng của bạn; hoặc xác minh thông tin xác thực của họ. Tìm hiểu thêm
Tại sao ứng dụng lại chia sẻ dữ liệu này? Hãy chọn mọi câu trả lời phù hợp. Tìm hiểu thêm và xem ví dụ

Chức năng của ứng dụng
Phục vụ cho các tính năng trong ứng dụng của bạn. Ví dụ: để bật chức năng của ứng dụng hoặc xác thực người dùng. Tìm hiểu thêm

Phân tích
Phục vụ cho việc thu thập dữ liệu về cách người dùng sử dụng ứng dụng hoặc về hiệu suất của ứng dụng. Ví dụ: xem số người dùng đang sử dụng một tính năng cụ thể, theo dõi tình trạng hoạt động của ứng dụng, chẩn đoán và khắc phục lỗi/sự cố hoặc cải thiện hiệu suất về sau. Tìm hiểu thêm

Thông tin liên lạc của nhà phát triển
Dùng để gửi tin tức hoặc thông báo về bạn hoặc ứng dụng của bạn. Ví dụ: gửi một thông báo đẩy để thông báo cho người dùng về một bản cập nhật bảo mật quan trọng hoặc thông báo cho người dùng về tính năng mới trong ứng dụng của bạn. Tìm hiểu thêm

Quảng cáo hoặc tiếp thị
Dùng để hiển thị hoặc nhắm mục tiêu quảng cáo/thông tin tiếp thị hoặc đo lường hiệu suất của quảng cáo. Ví dụ: hiện quảng cáo trong ứng dụng, gửi thông báo đẩy để quảng bá sản phẩm/dịch vụ khác, hoặc chia sẻ dữ liệu với đối tác quảng cáo. Tìm hiểu thêm

Chống lừa đảo, bảo mật và tuân thủ quy định
Dùng để phòng chống gian lận, đảm bảo tính bảo mật và tuân thủ pháp luật. Ví dụ: theo dõi những lần đăng nhập không thành công để phát hiện hoạt động có khả năng là gian lận. Tìm hiểu thêm

Cá nhân hóa
Dùng để điều chỉnh ứng dụng của bạn cho phù hợp với người dùng, chẳng hạn như cung cấp nội dung đề xuất hoặc gợi ý. Ví dụ: gợi ý danh sách phát theo thói quen nghe của người dùng hoặc cung cấp tin tức địa phương dựa trên vị trí của người dùng. Tìm hiểu thêm

Quản lý tài khoản
Dùng để thiết lập hoặc quản lý tài khoản người dùng Ví dụ: cho phép người dùng tạo tài khoản; thêm thông tin vào tài khoản bạn cung cấp để sử dụng trên các dịch vụ của bạn; đăng nhập vào ứng dụng của bạn; hoặc xác minh thông tin xác thực của họ. Tìm hiểu thêm

14.2.1, Vị trí
Vị trí ước chừng
Vị trí chính xác
14.2.2, Thông tin cá nhân
Tên
Địa chỉ email
Mã nhận dạng người dùng
Địa chỉ
Số điện thoại
Chủng tộc và dân tộc
Quan điểm chính trị hoặc tôn giáo
Khuynh hướng tính dục
Thông tin khác
14.2.3,Thông tin tài chính
Thông tin thanh toán của người dùng
Nhật ký mua hàng
Điểm tín dụng
Thông tin tài chính khác
14.2.4, Sức khỏe và thể dục
Thông tin về sức khoẻ
Thông tin về hoạt động thể dục
14.2.5, Thông báo
Email
SMS hoặc MMS
Thông báo khác trong ứng dụng
14.2.6, Ảnh và video
Ảnh
Videos
14.2.7, Tệp âm thanh
Bản ghi âm thanh hoặc giọng nói
Tệp nhạc
Tệp âm thanh khác
14.2.8, Tệp và tài liệu
Tệp và tài liệu
14.2.9, Lịch
Sự kiện trên lịch
14.2.10, Danh bạ
Danh bạ
14.2.11, Hoạt động trong ứng dụng
Tương tác với ứng dụng
Nhật ký tìm kiếm trong ứng dụng
Ứng dụng đã cài đặt
Nội dung khác do người dùng tạo
Thao tác khác
14.2.12 Hoạt động duyệt web
Nhật ký duyệt web
14.2.13 Thông tin và hiệu suất của ứng dụng
Nhật ký sự cố
Thông tin chẩn đoán
Dữ liệu khác về hiệu suất của ứng dụng
14.2.14, Mã nhận dạng thiết bị hoặc mã nhận dạng khác
Mã nhận dạng thiết bị hoặc mã nhận dạng khác
14.3 Chọn 5 thẻ trogn số các thẻ
Biểu tượng cảm xúc -Cá nhân hóa
Blog - Xã hội
Bài tập thể dục - Bài tập thể dục, Sức khỏe và thể dục
Bàn phím - Cá nhân hóa
Bách khoa toàn thư - Sách và tài liệu tham khảo
Bóng bầu dục - Thể thao
Bóng chày - Thể thao
Bản đồ và chỉ đường 
Bảo dưỡng xe - Ô tô và phương tiện 
Bảo hiểm - Bảo hiểm, Tài chính  Bảo hiểm nhà ở
Bảo hiểm, Tài chính - Bảo hiểm xe
Bảo hiểm, Tài chính - Cho thuê ô tô
Du lịch và địa phương - Chuyện đùa
Giải trí, Hài hước - Chăm sóc trẻ
Nuôi dạy con - Chơi khăm
Giải trí, Hài hước - Chương trình khách hàng thân thiết
Mua sắm - Chỉnh sửa video
Trình chỉnh sửa và phát video - Chủ đề
Cá nhân hóa - Cá nhân hóa
Cá nhân hóa - Các môn thể thao dùng vợt
Thể thao - Công cụ
Công cụ - Công thức
Thực phẩm và đồ uống - Di chuyển đường hàng không
Du lịch và địa phương - Doanh nghiệp
Doanh nghiệp - Du lịch và địa phương
Du lịch và địa phương - Dịch vụ mạng nghề nghiệp
Doanh nghiệp - Tìm việc làm 
Email - Liên lạc 
Emoji - Cá nhân hóa 
Ghi âm cuộc gọi - Công cụ
Giao đồ ăn - Thực phẩm và đồ uống
Giáo dục - Giáo dục
Giáo dục khoa học - Giáo dục
Giáo dục mầm non - Giáo dục
Giáo dục ngôn ngữ - Giáo dục, Giáo dục ngôn ngữ
Giáo dục tiểu học - Giáo dục
Giải trí - Giải trí
Giảm cân - Sức khỏe và thể dục
Guitar - Nhạc cụ, Nhạc và âm thanh
Gặp gỡ những người mới - Xã hội
Gọi video - Liên lạc
Hiệu ứng âm thanh - Nhạc và âm thanh
Huấn luyện thể thao - Thể thao
Hài hước - Giải trí, Hài hước
Hình nền - Cá nhân hóa
Hướng dẫn chương trình truyền hình - Giải trí, TV
Hướng dẫn du lịch - Du lịch và địa phương
Hướng dẫn học tập - Giáo dục
Hẹn hò
Hội họa - Nghệ thuật và thiết kế
Karaoke - Nhạc và âm thanh
Khoản vay - Tài chính
Khung ảnh - Nhiếp ảnh, Trình chỉnh sửa ảnh
Khách sạn và nhà/căn hộ du lịch - Du lịch và địa phương
Kiểu tóc - Làm đẹp
Kết nối mạng - Công cụ, Kết nối mạng
Liên lạc - Liên lạc
Luyện thi - Giáo dục
Làm đẹp - Làm đẹp
Lịch - Năng suất
Lối sống - Lối sống
Lời bài hát - Nhạc và âm thanh
Mua sắm - Mua sắm
Mua xe - Ô tô và phương tiện
Màn hình khóa - Cá nhân hóa
Máy tính - Công cụ
Máy ảnh - Nhiếp ảnh
Mạng riêng ảo (VPN) - Công cụ, Kết nối mạng
Mặt đồng hồ - Cá nhân hóa, Mặt đồng hồ
Mặt đồng hồ: Anime - Cá nhân hóa, Mặt đồng hồ
Mặt đồng hồ: Cổ điển - Cá nhân hóa, Mặt đồng hồ
Mặt đồng hồ: Hoạt hình - Cá nhân hóa, Mặt đồng hồ
Mặt đồng hồ: Nghệ thuật - Cá nhân hóa, Mặt đồng hồ
Mặt đồng hồ: Ngày lễ - Cá nhân hóa, Mặt đồng hồ
Mặt đồng hồ: Thiên nhiên - Cá nhân hóa, Mặt đồng hồ
Mặt đồng hồ: Thể thao - Cá nhân hóa, Mặt đồng hồ
Mặt đồng hồ: Trò chơi - Cá nhân hóa, Mặt đồng hồ
Mặt đồng hồ: Âm nhạc - Cá nhân hóa, Mặt đồng hồ
Mỹ phẩm - Làm đẹp
Nghệ thuật và thiết kế - Nghệ thuật và thiết kế
Ngân hàng trên thiết bị di động - Tài chính
Ngủ - Sức khỏe và thể dục
Ngữ pháp - Giáo dục, Giáo dục ngôn ngữ
Nhiếp ảnh - Nhiếp ảnh
Nhà cung cấp dịch vụ không dây - Liên lạc
Nhà hàng - Thực phẩm và đồ uống
Nhà tự động - Nhà và nội thất
Nhà và nội thất - Nhà và nội thất
Nhạc chuông - Cá nhân hóa
Nhạc cụ - Nhạc cụ, Nhạc và âm thanh
Nhạc và âm thanh - Nhạc và âm thanh
Nhận dạng người gọi - Liên lạc
Nhắn tin văn bản - Liên lạc
Nuôi dạy con - Nuôi dạy con
Năng suất - Năng suất
Phim - Giải trí, Phim
Phát trực tuyến video -Trình chỉnh sửa và phát video
Phát âm - Giáo dục, Giáo dục ngôn ngữ
Phương tiện giao thông công cộng - Du lịch và địa phương, Phương tiện giao thông công cộng
Phản chiếu - Công cụ
Phỏng vấn xin việc - Doanh nghiệp, Tìm việc làm
Quyền riêng tư và bảo mật - Công cụ, Quyền riêng tư và bảo mật
Quần vợt - Thể thao
Sách nói - Sách và tài liệu tham khảo
Sách tô màu - Giải trí, Nghệ thuật và thiết kế, Sách tô màu
Sách và tài liệu tham khảo - Sách và tài liệu tham khảo
Sổ tay - Năng suất
Sức khỏe và thể dục - Sức khỏe và thể dục
Sự kiện
TV - Giải trí, TV
Taxi và đi chung xe - Du lịch và địa phương
Tài chính - Tài chính
Thanh toán qua thiết bị di động - Tài chính
Theo dõi hoạt động - Sức khỏe và thể dục
Thiết kế nội thất - Nhà và nội thất
Thiết kế với sự hỗ trợ của máy tính - Năng suất
Thiền - Sức khỏe và thể dục
Thể thao - Thể thao
Thời tiết - Thời trang
Mua sắm - Thực phẩm và đồ uống
Thực phẩm và đồ uống - Thực tế ảo
Giải trí - Tin tức và tạp chí
Tin tức và tạp chí - Tiếp tục
Doanh nghiệp, Tìm việc làm - Tiền mã hóa
Tài chính - Toán học
Giáo dục - Truyền hình trực tiếp
Giải trí, TV - Truyện tranh
Trình chạy - Cá nhân hóa
Trình chỉnh sửa và phát video - Trình chỉnh sửa và phát video
Trình chỉnh sửa ảnh - Nhiếp ảnh, Trình chỉnh sửa ảnh
Trình duyệt web - Công cụ
Trình ghi âm - Nhạc và âm thanh
Trình phát video - Trình chỉnh sửa và phát video
Trình quét mã vạch - Công cụ
Trình quản lý mật khẩu - Công cụ, Quyền riêng tư và bảo mật
Trượt tuyết- Thể thao
Trợ lý cá nhân - Công cụ
Tài chính cá nhân - Tài chính
Tài liệu tôn giáo - Sách và tài liệu tham khảo
Tàu - Du lịch và địa phương, Phương tiện giao thông công cộng
Tìm việc làm - Doanh nghiệp, Tìm việc làm
Tô màu theo số - Giải trí, Nghệ thuật và thiết kế, Sách tô màu
Tải video xuống - Trình chỉnh sửa và phát video
Từ điển - Sách và tài liệu tham khảo
Tử vi - Lối sống
Tự lực - Lối sống
Vé xem phim, bài đánh giá và danh sách phim - Giải trí, Phim
Võ thuật - Thể thao
Văn học thiếu nhi - Sách và tài liệu tham khảo
Wi-Fi - Công cụ, Kết nối mạng
Xe buýt - Du lịch và địa phương, Phương tiện giao thông công cộng
Xã hội - Xã hội
Y tế 
Yoga - Bài tập thể dục, Sức khỏe và thể dục
Ô tô và phương tiện - Ô tô và phương tiện
Ăn kiêng - Sức khỏe và thể dục
Đang chạy - Thể thao
Đi thuyền - Thể thao
Điều khiển từ xa - Công cụ
Đo lường - Công cụ
Đua ngựa - Thể thao
Đua xe - Thể thao
Đài - Nhạc và âm thanh
Đào tạo lái xe - Giáo dục
Đèn pin - Công cụ
Đầu tư - Tài chính
Đồng hồ tốc độ - Ô tô và phương tiện
Đồng hồ, đồng hồ báo thức và đồng hồ bấm giờ - Công cụ
Ứng dụng tổng hợp tin tức - Tin tức và tạp chí
Ứng dụng đọc sách điện tử - Sách và tài liệu tham khảo

14.4 Loại (chọn môt loại trong các loại sau)
Bản đồ và đường đi
Cá nhân hóa
Công cụ
Doanh nghiệp
Du lịch và địa phương
Giáo dục
Giải trí
Hẹn hò
Liên lạc
Làm đẹp
Lối sống
Mua sắm
Nghệ thuật và thiết kế
Nhiếp ảnh
Nhà và nội thất
Nuôi dạy con
Năng suất
Sách và tài liệu tham khảo
Sức khỏe và thể dục
Sự kiện
Tài chính
Thư viện và bản minh họa
Thể thao
Thời tiết
Thực phẩm và đồ uống
Tin tức và tạp chí
Truyện tranh
Trình chỉnh sửa và phát video
Xã hội
Y tế
Âm nhạc và âm thanh
Ô tô và phương tiện đi lại

14.5 Trang web
ghi cho tôi là: https://quangninh-io.github.io

14.6 Trang thông tin mặc định trên Cửa hàng Play (viết đủ theo các ngôn ngữ trong app hỗ trợ)
Tên ứng dụng 
Mô tả ngắn
Mô tả đầy đủ




15 Sau đó viết tài liệu hướng dẫn up chợ cho Ios dang ios.md lưu vào thư mục docs/upload

15.1 đăng ký Register an App ID chọn những option nào 
    
5G Network Slicing
    
Access Wi-Fi Information
    
Accessibility Merchant API Control
    
Accessory Data Provider
    
Accessory Setup Extension
    
Accessory Transport Extension
    
Accessory Transport Security
    
Account Creation Requires Phone Number
    
App Attest
    
App Attest Opt-In
    
App Groups
    
App Identifier for OS Data Transfer
Configure
    
Apple Pay Payment Processing
    
Associated Domains
    
AutoFill Credential Provider
    
Background GPU Access
    
Background Inference
    
Carrier-Constrained Network Category and Optimized
    
Claim USB Accessory
    
ClassKit
    
Communication Notifications
    
Critical Messaging
    
Cross-architecture Compatibility Framework
    
Custom Network Protocol
    
Data Protection



    
Declared Age Range
    
Default Calling App
    
Default Carrier Messaging App
    
Default Dialer App
    
Default Messaging App
    
Default Navigation App
    
Default Translation App
    
Device Discovery Pairing Access
    
Digital Credentials API - Mobile Document Provider
    
DriverKit (development)
Development only. Learn more
Provisioning support required.
    
DriverKit Allow Any UserClient (development)
Development only. Learn more
Provisioning support required.
    
DriverKit Allow Third Party UserClients
    
DriverKit Communicates with Drivers
    
DriverKit Family Audio (development)
Development only. Learn more
Provisioning support required.
    
DriverKit Family HID Device (development)
Development only. Learn more
Provisioning support required.
    
DriverKit Family HID EventService (development)
Development only. Learn more
Provisioning support required.
    
DriverKit Family MIDI (development)
Development only. Learn more
Provisioning support required.
    
DriverKit Family Networking (development)
Development only. Learn more
Provisioning support required.
    
DriverKit Family SCSIController (development)
Development only. Learn more
Provisioning support required.
    
DriverKit Family Serial (development)
Development only. Learn more
Provisioning support required.
    
DriverKit PCI (development)
    
DriverKit Transport HID (development)
Development only. Learn more
Provisioning support required.
    
DriverKit USB Transport (development)
Development only. Learn more
Provisioning support required.
    
EnergyKit
    
EnergyKit LoadEvents
    
Enhanced Security
    
Extended Virtual Addressing
    
Family Controls (Development)
Development only.
    
Family Controls App and Website Usage
    
FileProvider Testing Mode
    
FinanceKit Transaction Picker UI
    
Fonts
    
Foveated Streaming Session
    
FSKit Module
    
FSKit Mounter
    
Game Center
    
Group Activities
    
Head Pose
    
HealthKit
    
HealthKit Estimate Recalibration
    
HLS Interstitial Previews
    
HomeKit
    
Hotspot
    
iCloud


    
iCloud Extended Share Access
    
ID Verifier - Display Only
    
In-App Purchase
    
Increased Debugging Memory Limit
    
Increased Memory Limit
    
Inter-App Audio
    
Journaling Suggestions
    
Live Assistance
    
Location Push Service Extension
    
Low Latency HLS
    
Low-Latency Streaming
    
Manage Thread Network Credentials (development)
Development only. Learn more
Provisioning support required.
    
Managed App Installation UI
    
Maps
    
Matter Allow Setup Payload
    
MDM Managed Associated Domains
    
Media Device Discovery
    
Media Extension Format Reader
    
Media Extension Video Decoder
    
Media Sharing Extension
Configure
    
Messages Collaboration
    
Multipath
    
Multitasking Camera Access
    
Nearby Interaction DL-TDoA (development)
    
Network Extensions
    
Network Topology Observation
    
NFC Tag Reading
    
On Demand Install Capable for App Clip Extensions
    
Personal VPN
    
Push Notifications

    
Push to Talk
    
Sensitive Content Analysis
    
Shallow Depth and Pressure
    
Shared with You
    
Side Button Access
    
Sign In with Apple
Configure
    
SIM Inserted for Wireless Carriers
    
Siri
    
Spatial Audio Profile
    
StoreKit External Purchases or Offers
    
StoreKit External Purchases or Offers (EU)
    
Suggested Actions
    
Sustained Execution
    
System Extension
    
Tap to Share
    
Time Sensitive Notifications
    
Trust Insights
    
User Management
    
Virtualization
    
VMNet
    
Wallet
    
WeatherKit
    
Wi-Fi Aware
    
Wi-Fi Network Sharing
    
Wireless Accessory Configuration
    
Wireless Insights Service Predictions
    
Mac Catalyst (Existing Apps Only)

15.2 Promotional Text (chỉ ghi tiếng Anh)
15.3 Description (chỉ ghi tiếng Anh và cấu cuối cùng của description sẽ là "Terms of Use (EULA): https://www.apple.com/legal/internet-services/itunes/dev/stdeula/")
15.4 Keywords (đưa ra 3 option cho tôi chọn chỉ ghi tiếng anh)
15.5 Support URL (đưa tôi đường dẫn link support.html)
15.6 Marketing URL (Ghi cho tôi là https://quangninh-io.github.io)
15.7 Version (ver là gì)
15.8 Copyright (năm hiện tại + tên app)
15.9 Note (chỉ ghi tiếng Anh cho tôi)
15.20 Subtitle(chỉ ghi tiếng anh)
15.21 Category (chọn 2 tag trong số những tag dưới)
Primary   Books   Business   Developer Tools   Education   ✓ Entertainment   Finance   Food & Drink   Games   Graphics & Design   Health & Fitness   Lifestyle   Magazines & Newspapers   Medical   Music   Navigation   News   Photo & Video   Productivity   Reference   Shopping   Social Networking   Sports   Stickers   Travel   Utilities   Weather   
15.22 Content Rights (chọn gì)
Does your app contain, show, or access third-party content?
Yes, it contains, shows, or accesses third-party content, and I have the necessary rights
No, it does not contain, show, or access third-party content
15.23 Age Ratings (chọn gì)
In-App Controls
No    Yes
Parental Controls

?
Settings or tools that allow parents/guardians to monitor, manage or restrict a child's access to in-app content or features that may not be suitable.



Age Assurance

?
Mechanism to confirm an individual's age meets the age requirement for accessing specific content or services.



Capabilities
No    Yes
Unrestricted Web Access

?
Users can navigate to any webpage within the app or freely browse the web.



User-Generated Content

?
Includes the broad distribution of content created by users as a component of the app's intended user experience.



Social Media

?
Redistribution, amplification, or interaction with user-generated content through a social feed or similar discovery method that visibly spreads content to many users.



Social Media Disabled for Users Under 13

?
Users under 13 don’t have access to social media capabilities. At a minimum, the Declared Age Range API is called to check users’ age ranges before enabling social media features. Only age-appropriate UGC is delivered.



Messaging and Chat

?
Users can directly communicate with one another through features within the app.



Advertising

?
Paid promotion of products or services within the app.


Cancel

-----
Mature Themes
None    Infrequent    Frequent
Profanity or Crude Humor

?
Profanity or Crude Humor: Offensive or vulgar language that may be considered rude, obscene, or inappropriate.




Horror/Fear Themes

?
Content or storylines that evoke feelings of anxiety, dread, or terror.

-----
Medical or Wellness
None    Infrequent    Frequent
Medical or Treatment Information

?
Content that provides diagnoses or guidance around the management of medical conditions or health and wellness.




Select if your app has the following:
No    Yes
Health or Wellness Topics

?
Content that provides self-care or lifestyle recommendations.

--------
Sexuality or Nudity
None    Infrequent    Frequent
Mature or Suggestive Themes

?
Content that implies or indirectly references sexual or mature topics without being explicit or topics for older audiences due to the complex, intense, or sensitive nature, which may deal with real-world issues or content unsuitable for children.




Sexual Content or Nudity

?
Non-explicit depictions of sexual behavior, including brief or partial nudity.




Graphic Sexual Content and Nudity

?
Explicit, detailed depictions of sexual activity or nudity.


-------
Violence
None    Infrequent    Frequent
Cartoon or Fantasy Violence

?
Physical conflict or harm of an exaggerated or fantastical nature that can easily be distinguished from real life.




Realistic Violence

?
Aggressive physical conflict or harm involving humans in lifelike situations.




Prolonged Graphic or Sadistic Realistic Violence

?
Prolonged detailed or realistic-looking depictions of physical conflict.




Guns or Other Weapons

?
References to or depictions of guns, weapons, or objects that may cause bodily harm.

--------

Chance-Based Activities
None    Infrequent    Frequent
Simulated Gambling

?
Betting or wagering without using real money or in-game currency that can be exchanged for real money.




Contests

?
Events that allow users to compete with one another for rankings, rewards, or the achievement of personal goals.




Select if your app has the following:
No    Yes
Gambling

?
Betting or wagering using real money or in-game currency that may be exchanged for real money.



Loot Boxes

?
Virtual containers that provide players with randomized virtual items for purchase.

------------
en




Alcohol, Tobacco, or Drug Use or References

?
References to or depictions of the consumption of alcohol, tobacco products, or other licit or illicit substances.







 
 








