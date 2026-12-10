import csv
import random
from pathlib import Path
import unicodedata
import re

ROOT = Path(__file__).resolve().parent

PATTERNS = {
    'GREETING': '''xin chào
chào shop
hello shop
hi choco bot
chào bạn nhé
shop ơi chào buổi sáng
chúc shop buổi tối vui vẻ
có ai ở đây không
bot ơi bạn có ở đó không
mình mới vào trang xin chào
chào trợ lý tư vấn
rất vui được gặp bạn
alo có ai trực không
chào ngày mới
hân hạnh làm quen
hey bạn ơi
chào cửa hàng
xin gửi lời chào
chào buổi chiều
mình muốn chào hỏi trước''',
    'SEARCH_PRODUCT': '''shop bán những loại socola nào
cho mình tìm {p}
có bán {p} không
tìm giúp mình sản phẩm {p}
danh mục socola đen ở đâu
cho xem các loại socola sữa
mình muốn xem danh sách hộp quà
shop có dòng socola hạt nào
mở trang danh sách sản phẩm
xem chi tiết {p} ở đâu
cửa hàng kinh doanh mặt hàng gì
cho mình đường dẫn đến {p}
muốn tìm thanh socola vị cam
có sản phẩm {p} trên web không
liệt kê những loại socola của shop
tìm kiếm theo tên {p}
cho xem mẫu socola hạnh nhân
dòng sản phẩm quà tặng ở chỗ nào
cho mình xem các mẫu socola trắng
mình cần tìm tên sản phẩm {p}''',
    'PRICE_QUERY': '''{p} giá bao nhiêu
cho hỏi giá bán {p}
{p} bao nhiêu tiền một thanh
báo giá {p} giúp mình
giá niêm yết của {p} là bao nhiêu
{p} có giá bao nhiêu đồng
mua một hộp {p} tốn bao nhiêu tiền
giá thực trả của {p} sau giảm là bao nhiêu
cho mình biết giá hiện tại của {p}
{p} có đắt không giá thế nào
một cái {p} bao nhiêu vậy
chi phí mua {p} là mấy nghìn
muốn biết đơn giá {p}
{p} giá bn
hỏi giá tiền của {p}
giá của thanh socola này thế nào
sản phẩm {p} có mức giá gì
cho xem mức giá bán lẻ {p}
{p} bán với giá nào
một gói {p} hết bao nhiêu tiền''',
    'RECOMMEND_PRODUCT': '''tư vấn socola hợp khẩu vị cho mình
nên mua loại socola nào tặng người yêu
gợi ý socola ngon dưới 200k
mình thích vị đắng nên chọn loại nào
chọn giúp mình quà sinh nhật bằng socola
mới ăn socola lần đầu nên thử gì
ngân sách 300 nghìn nên mua socola nào
mình thích vị ngọt tư vấn giúp
có loại nào phù hợp để biếu sếp
đề xuất socola hạt cho mình
muốn mua quà valentine nên chọn gì
giúp mình lựa socola để thưởng thức
loại socola nào hợp với người thích cacao đậm
xin lời khuyên chọn hộp quà
có món nào đáng thử với 150k không
nên chọn socola sữa hay socola đen
mình cần một món quà socola đẹp
tư vấn loại socola cho bạn bè
đề xuất vài sản phẩm phù hợp ngân sách
muốn chọn socola ít đắng thì mua gì''',
    'COCOA_INFO': '''{p} chứa bao nhiêu phần trăm cacao
hàm lượng cacao của {p} là bao nhiêu
tỷ lệ cacao trong {p} thế nào
cho hỏi % cacao của {p}
{p} có bao nhiêu cacao
thành phần cacao chiếm mấy phần trăm trong {p}
độ đậm cacao của {p} là bao nhiêu
muốn biết phần trăm ca cao của {p}
{p} có tỷ lệ ca cao bao nhiêu
cho mình thông số cacao của {p}
chỉ số cacao của {p} là mấy
{p} có hàm lượng ca cao cao không
bao nhiêu phần trăm thành phần là cacao trong {p}
cho biết nồng độ cacao trong {p}
{p} có ghi phần trăm cacao không
xem lượng cacao ghi trên {p}
ca cao trong thanh {p} chiếm bao nhiêu
thông tin phần trăm cacao của sản phẩm {p}
{p} tỷ lệ cacao bao nhiêu %
mình cần kiểm tra hàm lượng cacao của {p}''',
    'STOCK_QUERY': '''{p} còn hàng không
{p} đã hết hàng chưa
trong kho còn bao nhiêu {p}
kiểm tra tồn kho {p}
{p} có sẵn để mua không
còn mấy thanh {p} trong kho
số lượng tồn của {p} là bao nhiêu
{p} còn đủ hàng không
shop còn {p} không
hàng {p} có bị hết chưa
cho hỏi tình trạng kho của {p}
{p} còn sản phẩm nào để bán không
có thể kiểm tra số lượng {p} còn lại không
{p} còn mấy cái
hiện giờ {p} còn tồn không
hàng {p} đã bán hết chưa
muốn biết số hàng {p} còn trong kho
{p} đang có hàng hay hết hàng
shop còn hàng sẵn {p} chứ
cho xem số lượng có sẵn của {p}''',
    'PROMOTION': '''shop có mã giảm giá nào
voucher nào đang hoạt động
mã choco10 dùng thế nào
có chương trình khuyến mãi gì
cho xin coupon giảm giá
mã freeship còn hiệu lực không
điều kiện áp dụng voucher là gì
làm sao nhập mã ưu đãi
mã giảm giá nhập ở đâu
shop có ưu đãi cho đơn hàng không
có mã miễn phí vận chuyển không
mã giảm giá tối thiểu bao nhiêu tiền
voucher có áp dụng được không
cho xem danh sách mã khuyến mãi
muốn dùng coupon khi mua hàng
mã giảm giá có hết hạn chưa
đang có chương trình sale nào
cách sử dụng mã choco10
đơn hàng cần bao nhiêu để dùng voucher
cửa hàng có ưu đãi giảm tiền không''',
    'ORDER_HELP': '''làm sao đặt hàng trên web
hướng dẫn mình mua socola
cách thêm sản phẩm vào giỏ hàng
muốn xem lại đơn đã đặt
hủy đơn hàng ở đâu
kiểm tra đơn hàng của mình như thế nào
làm sao xác nhận đã nhận hàng
cách tạo đơn hàng mới
đặt mua trên website cần làm gì
mở giỏ hàng ở đâu
muốn đổi số lượng trong giỏ
cách xem chi tiết đơn mua
đã đặt hàng rồi xem trạng thái ở đâu
hướng dẫn các bước mua hàng
muốn xóa sản phẩm khỏi giỏ hàng
chỗ nào để đặt mua sản phẩm
làm sao quản lý đơn hàng
đơn chờ xác nhận có hủy được không
muốn vào lịch sử mua hàng
cách hoàn tất đặt hàng''',
    'PAYMENT_HELP': '''shop hỗ trợ thanh toán bằng cách nào
có thanh toán khi nhận hàng không
trả tiền mặt lúc nhận được hàng không
cod là gì
có hỗ trợ chuyển khoản không
phương thức thanh toán của shop
trả tiền trước hay sau khi giao
có thanh toán bằng thẻ không
có cần thanh toán online không
làm sao trả tiền cho đơn hàng
có dùng ví điện tử được không
shop nhận thanh toán momo không
đơn hàng thanh toán qua hình thức gì
có cần trả tiền trước không
phương thức cod hoạt động ra sao
có thể trả tiền cho shipper không
mình muốn biết cách thanh toán
có hỗ trợ vnpay không
thanh toán khi giao tận nơi được không
shop có nhận tiền mặt không''',
    'SHIPPING_HELP': '''giao hàng mất bao lâu
phí giao hàng bao nhiêu
ship tới nhà trong mấy ngày
thời gian vận chuyển dự kiến
phí vận chuyển tính thế nào
shop giao hàng nhanh không
bao giờ hàng tới nơi
mấy ngày thì nhận được socola
chi phí ship là bao nhiêu
hướng dẫn thêm địa chỉ giao hàng
đổi địa chỉ nhận hàng ở đâu
shop giao hàng bằng cách nào
thời gian giao dự kiến là bao nhiêu
điền thông tin người nhận ở đâu
có giao tận nhà không
phí ship một đơn hàng thế nào
địa chỉ vận chuyển nhập chỗ nào
giao hàng trong bao nhiêu ngày làm việc
cho hỏi thời gian ship hàng
muốn thêm địa chỉ nhận socola''',
    'STORAGE_INFO': '''bảo quản socola như thế nào
socola có cần để tủ lạnh không
cách giữ socola không bị chảy
để socola ở đâu cho tốt
socola mở bao bì rồi cất thế nào
nhiệt độ bảo quản socola phù hợp
socola bị nóng phải làm gì
có nên phơi socola dưới nắng không
cách giữ socola ở nơi khô ráo
bọc socola sau khi mở như thế nào
socola để ngoài được không
lưu trữ socola sao cho đúng
cách cất hộp socola chưa dùng
để socola gần bếp được không
socola có cần tránh độ ẩm không
có thể bảo quản socola trong ngăn mát không
làm sao giữ hương vị socola
cách tránh socola bị tan chảy
socola nên để nơi thoáng mát không
hạn sử dụng socola xem ở đâu''',
    'OUT_OF_SCOPE': '''hôm nay thời tiết thế nào
kết quả bóng đá hôm qua
viết giúp mình chương trình java
giải bài toán phương trình
ai là tổng thống nước mỹ
kể cho mình một câu chuyện ma
chỉ cách sửa xe máy
tìm việc làm lập trình viên
giá vàng hôm nay bao nhiêu
mở nhạc cho mình nghe
nấu cơm như thế nào
dịch một đoạn văn tiếng anh
lịch chiếu phim ở rạp
cách học tiếng nhật
điểm thi đại học bao nhiêu
cho mình vay tiền
hướng dẫn chơi cờ vua
đi du lịch ở đâu đẹp
mật khẩu wifi nhà mình là gì
viết bài văn về mùa thu'''
}

PRODUCTS = ['socola đen 70%', 'socola đen 85%', 'socola đen vị cam', 'socola sữa truyền thống', 'socola sữa vanilla', 'socola trắng', 'socola hạnh nhân', 'socola hạt điều', 'socola hạt phỉ', 'hộp socola 6 viên', 'hộp socola 12 viên', 'hộp socola tổng hợp', 'socola đen 60%', 'socola sữa caramel', 'hộp socola trái tim']
PREFIXES = ['', 'shop ơi ', 'cho mình hỏi ', 'bạn ơi ', 'ad ơi ']
SUFFIXES = ['', ' nhé', ' ạ']


def normalize(text):
    text = unicodedata.normalize('NFD', text.lower().replace('đ', 'd'))
    return ' '.join(re.findall(r'[a-z0-9]+', ''.join(c for c in text if unicodedata.category(c) != 'Mn')))


def create_dataset():
    rng = random.Random(42)
    rows = []
    seen = set()
    for intent, block in PATTERNS.items():
        patterns = block.splitlines()
        assert len(patterns) == 20, intent
        indexes = list(range(20))
        rng.shuffle(indexes)
        for i, pattern in enumerate(patterns):
            split = 'train' if i in indexes[:16] else 'validation' if i in indexes[16:18] else 'test'
            for j in range(15):
                if '{p}' in pattern:
                    text = pattern.format(p=PRODUCTS[j])
                else:
                    text = PREFIXES[j // 3] + pattern + SUFFIXES[j % 3]
                if j % 4 == 1:
                    text = normalize(text)
                key = normalize(text)
                if key in seen:
                    raise ValueError(f'Câu trùng: {text}')
                seen.add(key)
                rows.append([text, intent, f'{intent}_{i + 1:02}', split])
    rng.shuffle(rows)
    with (ROOT / 'chatbot_data.csv').open('w', encoding='utf-8-sig', newline='') as file:
        writer = csv.writer(file)
        writer.writerow(['text', 'intent', 'group', 'split'])
        writer.writerows(rows)
    print(f'{len(rows)} câu hỏi mô phỏng')


if __name__ == '__main__':
    create_dataset()
